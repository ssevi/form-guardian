import { resolve } from 'path';
import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'form-guardian',
      fileName: (format) => 'form-guardian.' + format + '.js',
    },
  },
});
