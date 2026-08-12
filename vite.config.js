import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
// import { DevTools } from '@vitejs/devtools';

export default defineConfig({
	// devtools: {
	// 	enabled: true
	// },
	plugins: [
		vue()
		// DevTools()
	],
	// 使用相对路径打包，部署到 GitHub Pages 子路径时资源引用不会 404
	base: './',
	css: {
		preprocessorOptions: {
			scss: {
				silenceDeprecations: ['legacy-js-api']
			}
		}
	},
	test: {
		environment: 'jsdom',
		globals: true
	},
	build: {
		rolldownOptions: {
			devtools: {}
		}
	}
});
