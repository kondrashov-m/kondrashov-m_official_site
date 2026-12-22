const { Transform } = require('node:stream');
const { transform } = require('esbuild');
const { src, dest, watch, series } = require('gulp');

// Р“Р»Р°РІРЅС‹Р№ РёСЃС‚РѕС‡РЅРёРє вЂ” РєРѕСЂРµРЅСЊ GitHub Pages. РќРµ РєРѕРїРёСЂСѓРµРј СЃС‚Р°СЂС‹Рµ СЃР±РѕСЂРєРё Рё Р»РёС‡РЅС‹Рµ РєРѕРЅС„РёРіСѓСЂР°С†РёРё.
const pages = [
  '*.html', 'CNAME', 'robots.txt', 'sitemap.xml', 'styles.css', 'favicon.ico', 'resume.pdf',
  'css/**', 'js/**', 'images/**', 'history/**', 'now/**', 'docs/*.html', 'dist/*.html', 'src/*.html',
  'binder/**', 'automatics/lectures.json', 'projects/projects.json',
  'creatingMI/**', 'creatingSSH/**', 'berloga/berloga.wav'
];

function minify(file, _, done) {
  const loader = file.extname.slice(1);
  if (!['css', 'js'].includes(loader) || /^history[\\/]/.test(file.relative)) return done(null, file);
  transform(file.contents.toString(), {
    loader, minify: true, charset: 'utf8', legalComments: 'inline',
    sourcefile: file.relative, target: 'es2020'
  }).then(({code, warnings}) => {
    for (const warning of warnings) console.warn(file.relative, warning.text);
    file.contents = Buffer.from(code);
    done(null, file);
  }, done);
}

function build() {
  return src(pages, { base: '.', encoding: false })
    .pipe(new Transform({ objectMode: true, transform: minify }))
    .pipe(dest('_site'));
}

function watchSite() {
  return watch(pages, build);
}

exports.build = build;
exports.watch = series(build, watchSite);
exports.default = exports.watch;
