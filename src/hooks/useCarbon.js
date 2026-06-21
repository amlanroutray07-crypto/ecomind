import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { 
  calculateActivityEmissions, 
  getWeeklyTrendData, 
  getCategoryTotalsForDays, 
  calculateStreak,
  getLocalDateString
} from '../utils/carbonCalc';

// Pre-populated realistic history for demonstration
const MOCK_LOGS = [
  { id: 'mock-14', timestamp: new Date().toISOString(), category: 'food', activity: 'veganMeal', value: 1, emissions: 0.4, activityLabel: 'Vegan meal' },
  { id: 'mock-15', timestamp: new Date().toISOString(), category: 'home', activity: 'electricityPerKwh', value: 4, emissions: 0.932, activityLabel: 'Electricity usage' }
];

export function useCarbon() {
  const { currentUser } = useAuth();
  
  const [logs, setLogs] = useState([]);
  const [reductionTarget, setReductionTarget] = useState(20);
  const [actionPlan, setActionPlan] = useState('');
  const [dataLoaded, setDataLoaded] = useState(false);

  // Load user data
  useEffect(() => {
    if (!currentUser) {
      setLogs([]);
      setDataLoaded(false);
      return;
    }

    if (isFirebaseConfigured) {
      // Load from Firestore
      const userRef = doc(db, 'users', currentUser.uid);
      const unsubscribe = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setLogs(data.logs || []);
          setReductionTarget(data.reductionTarget || 20);
          setActionPlan(data.actionPlan || '');
        } else {
          setLogs([]);
        }
        setDataLoaded(true);
      });
      return unsubscribe;
    } else {
      // Load from local storage with user isolation
      const keyPrefix = `ecomind_${currentUser.uid}`;
      const savedLogs = localStorage.getItem(`${keyPrefix}_logs`);
      const savedTarget = localStorage.getItem(`${keyPrefix}_reduction_target`);
      const savedPlan = localStorage.getItem(`${keyPrefix}_action_plan`);
      
      setLogs(savedLogs ? JSON.parse(savedLogs) : []);
      setReductionTarget(savedTarget ? parseInt(savedTarget, 10) : 20);
      setActionPlan(savedPlan || '');
      setDataLoaded(true);
    }
  }, [currentUser]);

  // Sync to database
  const syncData = async (newLogs, newTarget, newPlan) => {
    if (!currentUser) return;

    if (isFirebaseConfigured) {
      const userRef = doc(db, 'users', currentUser.uid);
      await setDoc(userRef, {
        logs: newLogs,
        reductionTarget: newTarget,
        actionPlan: newPlan
      }, { merge: true });
    } else {
      const keyPrefix = `ecomind_${currentUser.uid}`;
      localStorage.setItem(`${keyPrefix}_logs`, JSON.stringify(newLogs));
      localStorage.setItem(`${keyPrefix}_reduction_target`, newTarget.toString());
      localStorage.setItem(`${keyPrefix}_action_plan`, newPlan);
    }
  };

  // State mutators wrapper
  const addLog = (category, activity, value, activityLabel) => {
    const emissions = calculateActivityEmissions(category, activity, value);
    const newEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      category,
      activity,
      value: parseFloat(value),
      emissions,
      activityLabel: activityLabel || activity
    };
    
    const newLogs = [newEntry, ...logs];
    setLogs(newLogs);
    syncData(newLogs, reductionTarget, actionPlan);
    return newEntry;
  };

  const deleteLog = (id) => {
    const newLogs = logs.filter(log => log.id !== id);
    setLogs(newLogs);
    syncData(newLogs, reductionTarget, actionPlan);
  };

  const clearLogs = () => {
    setLogs([]);
    syncData([], reductionTarget, actionPlan);
  };

  const resetToMock = () => {
    setLogs(MOCK_LOGS);
    syncData(MOCK_LOGS, reductionTarget, actionPlan);
  };

  const updateTarget = (val) => {
    setReductionTarget(val);
    syncData(logs, val, actionPlan);
  };

  const updatePlan = (plan) => {
    setActionPlan(plan);
    syncData(logs, reductionTarget, plan);
  };

  // Calculations
  const weeklyTotals = getCategoryTotalsForDays(logs, 7);
  const weeklyTrend = getWeeklyTrendData(logs);
  const activeStreak = calculateStreak(logs);

  const getEarnedBadges = () => {
    const badges = [];
    if (logs.length > 0) {
      badges.push({
        id: 'badge-first-log',
        title: 'First Log',
        description: 'Initiated carbon journey by logging your first activity.',
        icon: '🌱',
        dateEarned: getLocalDateString(logs[logs.length - 1].timestamp)
      });
    }

    const activePast7Days = logs.some(log => {
      const diffTime = Math.abs(new Date() - new Date(log.timestamp));
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) <= 7;
    });

    if (activePast7Days && weeklyTotals.total < 50) {
      badges.push({
        id: 'badge-green-week',
        title: 'Green Week',
        description: 'Maintained a weekly carbon footprint below 50 kg CO₂e.',
        icon: '💚',
        dateEarned: getLocalDateString(new Date())
      });
    }

    const dailyEmissionsMap = {};
    logs.forEach(log => {
      const dateStr = getLocalDateString(log.timestamp);
      dailyEmissionsMap[dateStr] = (dailyEmissionsMap[dateStr] || 0) + log.emissions;
    });

    const neutralDays = Object.entries(dailyEmissionsMap).filter(([_, total]) => total < 1.0);
    if (neutralDays.length > 0) {
      neutralDays.sort((a, b) => new Date(a[0]) - new Date(b[0]));
      badges.push({
        id: 'badge-carbon-neutral',
        title: 'Carbon Neutral Day',
        description: 'Successfully kept a daily carbon footprint below 1.0 kg CO₂e.',
        icon: '🍃',
        dateEarned: neutralDays[0][0]
      });
    }
    return badges;
  };

  const earnedBadges = getEarnedBadges();
  const globalAverage = 70;
  const goalTargetLimit = globalAverage * (1 - reductionTarget / 100);
  const isGoalAchieved = weeklyTotals.total <= goalTargetLimit;
  const progressPercentage = Math.min(100, Math.round((weeklyTotals.total / goalTargetLimit) * 100));

  return {
    logs,
    reductionTarget,
    actionPlan,
    weeklyTotals,
    weeklyTrend,
    activeStreak,
    earnedBadges,
    goalTargetLimit,
    isGoalAchieved,
    progressPercentage,
    setReductionTarget: updateTarget,
    setActionPlan: updatePlan,
    addLog,
    deleteLog,
    clearLogs,
    resetToMock,
    dataLoaded
  };
}
