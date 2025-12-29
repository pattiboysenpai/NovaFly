/**
 * Generate unique booking reference
 * Format: NV + timestamp + random 4 digits
 * Example: NV1704567890123
 */
const generateBookingReference = () => {
  const timestamp = Date.now();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `NV${timestamp}${random}`;
};

/**
 * Generate transaction ID for payments
 * Format: TXN + timestamp + random 6 digits
 */
const generateTransactionId = () => {
  const timestamp = Date.now();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `TXN${timestamp}${random}`;
};

/**
 * Generate seat numbers
 * Format: Row + Letter (e.g., 12A, 15B)
 */
const generateSeatNumbers = (count, startRow = 1) => {
  const seats = [];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  let row = startRow;
  let letterIndex = 0;
  
  for (let i = 0; i < count; i++) {
    seats.push(`${row}${letters[letterIndex]}`);
    letterIndex++;
    if (letterIndex >= letters.length) {
      letterIndex = 0;
      row++;
    }
  }
  
  return seats;
};

module.exports = {
  generateBookingReference,
  generateTransactionId,
  generateSeatNumbers
};
