// In-memory data store
export const mockDb = {
  users: [],
  applications: [],
  interviews: [],
};

// Generates a mock Mongo-like ObjectId string
export const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};
