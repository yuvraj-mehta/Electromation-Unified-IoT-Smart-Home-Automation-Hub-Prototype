const fs = require('fs');
const https = require('https');

const stateJson = JSON.parse(fs.readFileSync(require('os').homedir() + '/.expo/state.json', 'utf8'));
const sessionSecret = stateJson.auth.sessionSecret;

const buildId = 'c7a3a5a2-d579-4775-8a4e-9ab38f60d42b';
const projectId = 'ec9103be-30f5-4530-a7a2-38275bba9a31';

const req = https.request({
  hostname: 'api.expo.dev',
  path: `/v2/projects/${projectId}/builds/${buildId}`,
  method: 'GET',
  headers: {
    'expo-session': sessionSecret
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const build = JSON.parse(data).data;
      const logUrl = build.logFiles[0];
      console.log('Log URL:', logUrl);
      
      const req2 = https.get(logUrl, (res2) => {
        let logData = '';
        res2.on('data', chunk => logData += chunk);
        res2.on('end', () => {
          // Grep for 'e:' which represents Kotlin errors
          const lines = logData.split('\n');
          const errors = lines.filter(l => l.includes('e:') || l.includes('FAILED') || l.includes('Exception'));
          console.log('Errors found:');
          console.log(errors.slice(-20).join('\n'));
        });
      });
    } catch(e) {
      console.log('Error parsing build JSON:', e);
    }
  });
});
req.end();
