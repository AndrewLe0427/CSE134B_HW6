module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({
    'src/styles.css': 'styles.css',
    'src/theme.js': 'theme.js',
    'src/github-projects.js': 'github-projects.js',
    'src/explorer.js': 'explorer.js'
  });

  eleventyConfig.addFilter('jsonForScript', value =>
    JSON.stringify(value).replace(/</g, '\\u003c')
  );

  return {
    dir: {
      input: 'src',
      output: '_site'
    },
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk'
  };
};