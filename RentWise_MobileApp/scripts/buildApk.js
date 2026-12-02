const { execSync } = require('child_process');
const path = require('path');

const rawEnv = process.argv[2] || process.env.APP_ENV || 'local';
const buildType = process.argv[3] === 'debug' ? 'assembleDebug' : 'assembleRelease';

const rootDir = path.resolve(__dirname, '..');
const androidDir = path.join(rootDir, 'android');

execSync(`node scripts/setEnv.js ${rawEnv}`, {
  cwd: rootDir,
  stdio: 'inherit',
});

const normalizedEnv =
  rawEnv.toLowerCase() === 'prod' || rawEnv.toLowerCase() === 'production'
    ? 'production'
    : 'local';

const gradleCmd = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const archFlag =
  process.env.ALL_ARCHS === 'true'
    ? ''
    : ' -PreactNativeArchitectures=arm64-v8a,armeabi-v7a';

execSync(
  `${gradleCmd} ${buildType} -PAPP_ENV=${normalizedEnv}${archFlag} --max-workers=2`,
  {
    cwd: androidDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      CMAKE_BUILD_PARALLEL_LEVEL: process.env.CMAKE_BUILD_PARALLEL_LEVEL || '2',
    },
  }
);
