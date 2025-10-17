// Shared types for the application

export type Bindings = {
  DB: D1Database;
};

export type Variables = {
  userId: number;
};

export type AppContext = {
  Bindings: Bindings;
  Variables: Variables;
};
