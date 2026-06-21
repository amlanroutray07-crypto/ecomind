/**
 * Static emission factors (kg CO2e per unit) based on standard guidelines.
 */
export const emissionFactors = {
  transport: {
    carPerKm: 0.21,          // kg CO₂e per km (average petrol car)
    flightPerHour: 90,       // kg CO₂e per flight hour
    busPerKm: 0.089,         // kg CO₂e per passenger km
    trainPerKm: 0.041,       // kg CO₂e per passenger km
  },
  food: {
    meatMeal: 3.3,           // kg CO₂e per beef meal
    chickenMeal: 0.9,        // kg CO₂e per chicken/pork meal
    veganMeal: 0.4,          // kg CO₂e per vegan meal
    foodWasteKg: 2.5,        // kg CO₂e per kg of food waste
  },
  home: {
    electricityPerKwh: 0.233,// kg CO₂e per kWh electricity
    gasPerKwh: 0.203,        // kg CO₂e per kWh natural gas
  },
  shopping: {
    clothingItem: 10,        // kg CO₂e per new clothing item
    electronicsItem: 70,     // kg CO₂e per new electronic item
    onlineOrder: 0.5,        // kg CO₂e per online delivery order
  }
};
