# Reproducing benchmarks

Run `npm ci`, `npm run build:dist`, and `npm run build -w packages/web` in a clean checkout. Run `npm run bench` to write results. Inspect the diff in [performance results](PERFORMANCE.md) and [machine-readable measurements](benchmark-results.json) before committing.

Compare the same synthetic event count, runtime, hardware and build mode. Record each revision and repeat cold starts in fresh processes. Report failed targets alongside successful ones. The recorded 10,000-event run missed the 500 ms cold-start target. It provides no bound on memory use for larger files.
