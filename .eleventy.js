// Only the explicit build manifest can populate _site.
module.exports = function(config) {
  config.on('eleventy.before', () => require('./scripts/build-case-studies')());
  for(const target of ['projects.js','_includes/*.html','scripts/*.js','scripts/content/*.json','*.css','*.js','display/*'])
    config.addWatchTarget(target);
  return {dir:{input:'_includes',output:'_site'},templateFormats:[]};
};
