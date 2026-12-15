// O navegador sempre usa /api. A Vercel encaminha as chamadas ao serviço Java.
const origem = new URL(process.env.API_ORIGIN ?? '');
if (origem.protocol !== 'https:' || origem.username || origem.password ||
    origem.pathname !== '/' || origem.search || origem.hash) {
  throw new Error('Use em API_ORIGIN somente a URL HTTPS do serviço Render.');
}

export const config = {
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  rewrites: [
    { source: '/api/:path*', destination: origem.origin + '/api/:path*' },
    { source: '/(.*)', destination: '/index.html' },
  ],
};
