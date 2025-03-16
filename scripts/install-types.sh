#!/bin/bash

# Script to install missing TypeScript type declarations

echo "Installing missing TypeScript type declarations..."

cd server

# Install @types/winston
npm install --save-dev @types/winston

# Create type declaration file for prom-client
mkdir -p src/types
cat > src/types/prom-client.d.ts << EOL
declare module 'prom-client' {
  export class Registry {
    constructor();
    setDefaultLabels(labels: Record<string, string>): void;
    registerMetric(metric: any): void;
    contentType: string;
    metrics(): Promise<string>;
  }

  export class Counter {
    constructor(config: {
      name: string;
      help: string;
      labelNames?: string[];
    });
    inc(labels?: Record<string, string | number>, value?: number): void;
  }

  export class Gauge {
    constructor(config: {
      name: string;
      help: string;
      labelNames?: string[];
    });
    set(labels: Record<string, string | number>, value: number): void;
    inc(labels?: Record<string, string | number>, value?: number): void;
    dec(labels?: Record<string, string | number>, value?: number): void;
  }

  export class Histogram {
    constructor(config: {
      name: string;
      help: string;
      labelNames?: string[];
      buckets?: number[];
    });
    observe(labels: Record<string, string | number>, value: number): void;
  }

  export class Summary {
    constructor(config: {
      name: string;
      help: string;
      labelNames?: string[];
      percentiles?: number[];
    });
    observe(labels: Record<string, string | number>, value: number): void;
  }

  export function collectDefaultMetrics(config?: { register?: Registry }): void;
}
EOL

# Update tsconfig.json to include the new types directory
if ! grep -q "src/types" tsconfig.json; then
  sed -i '' 's/"typeRoots": \[/"typeRoots": \[\n      ".\/src\/types",/g' tsconfig.json
fi

echo "TypeScript type declarations installed successfully!" 