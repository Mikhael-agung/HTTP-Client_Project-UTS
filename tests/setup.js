// Simple setup for Jest tests
global.fetch = jest.fn();
global.alert = jest.fn();
global.confirm = jest.fn(() => true);

// Mock console
global.console = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn()
};