/**
 * Performance monitoring utilities
 */

class PerformanceMonitor {
  constructor() {
    this.metrics = {
      apiCalls: [],
      renders: [],
      interactions: [],
    };
    this.enabled = process.env.NODE_ENV === 'development';
  }

  // Track API call timing
  async measureApiCall(name, promise) {
    if (!this.enabled) return promise;

    const start = performance.now();
    try {
      const result = await promise;
      const duration = performance.now() - start;
      
      this.metrics.apiCalls.push({
        name,
        duration,
        timestamp: Date.now(),
        success: true,
      });

      if (duration > 100) {
        console.warn(`⚠️ Slow API call: ${name} took ${duration.toFixed(2)}ms`);
      } else {
        console.log(`✓ ${name}: ${duration.toFixed(2)}ms`);
      }

      return result;
    } catch (error) {
      const duration = performance.now() - start;
      
      this.metrics.apiCalls.push({
        name,
        duration,
        timestamp: Date.now(),
        success: false,
        error: error.message,
      });

      console.error(`❌ API call failed: ${name} (${duration.toFixed(2)}ms)`, error);
      throw error;
    }
  }

  // Track component render timing
  measureRender(componentName, callback) {
    if (!this.enabled) return callback();

    const start = performance.now();
    const result = callback();
    const duration = performance.now() - start;

    this.metrics.renders.push({
      component: componentName,
      duration,
      timestamp: Date.now(),
    });

    if (duration > 16) { // Longer than 1 frame at 60fps
      console.warn(`⚠️ Slow render: ${componentName} took ${duration.toFixed(2)}ms`);
    }

    return result;
  }

  // Track user interaction timing
  measureInteraction(actionName, callback) {
    if (!this.enabled) return callback();

    const start = performance.now();
    const result = callback();
    const duration = performance.now() - start;

    this.metrics.interactions.push({
      action: actionName,
      duration,
      timestamp: Date.now(),
    });

    console.log(`👆 ${actionName}: ${duration.toFixed(2)}ms`);

    return result;
  }

  // Get performance summary
  getSummary() {
    if (!this.enabled || this.metrics.apiCalls.length === 0) {
      return 'No metrics collected';
    }

    const apiDurations = this.metrics.apiCalls.map(m => m.duration);
    const renderDurations = this.metrics.renders.map(m => m.duration);

    return {
      apiCalls: {
        count: this.metrics.apiCalls.length,
        average: (apiDurations.reduce((a, b) => a + b, 0) / apiDurations.length).toFixed(2),
        min: Math.min(...apiDurations).toFixed(2),
        max: Math.max(...apiDurations).toFixed(2),
        slow: this.metrics.apiCalls.filter(m => m.duration > 100).length,
      },
      renders: {
        count: this.metrics.renders.length,
        average: renderDurations.length > 0 
          ? (renderDurations.reduce((a, b) => a + b, 0) / renderDurations.length).toFixed(2)
          : 0,
        slow: this.metrics.renders.filter(m => m.duration > 16).length,
      },
      interactions: {
        count: this.metrics.interactions.length,
      },
    };
  }

  // Print summary to console
  printSummary() {
    if (!this.enabled) return;

    const summary = this.getSummary();
    if (typeof summary === 'string') {
      console.log(summary);
      return;
    }

    console.group('📊 Performance Summary');
    console.log('API Calls:', summary.apiCalls);
    console.log('Renders:', summary.renders);
    console.log('Interactions:', summary.interactions);
    console.groupEnd();
  }

  // Clear metrics
  clear() {
    this.metrics = {
      apiCalls: [],
      renders: [],
      interactions: [],
    };
  }
}

// Singleton instance
export const perfMonitor = new PerformanceMonitor();

// Export to window for easy access in dev tools
if (typeof window !== 'undefined') {
  window.perfMonitor = perfMonitor;
}



