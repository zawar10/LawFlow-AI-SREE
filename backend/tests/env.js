// Runs before every test file: tests never call a real NLP service unless they start a fake one.
process.env.NODE_ENV = 'test';
process.env.ML_SERVICE_URL = 'http://127.0.0.1:9';
