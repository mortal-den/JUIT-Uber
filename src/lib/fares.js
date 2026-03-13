export const FARES = { auto: 40, cab: 80 }

export const getFare = (vehicleType) => FARES[vehicleType] ?? 0

// NEVER store fare in DB. Always compute with getFare(vehicle_type).
