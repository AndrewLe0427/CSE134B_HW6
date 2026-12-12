module.exports = function (eleventyConfig)
{
    eleventyConfig.addPassthroughCopy({
        'src/styles.css': 'styles.css',
        'src/theme.js': 'theme.js'
    });

    return {
        dir: {
            input: 'src',
            output: '_site'
        },
        markdownTemplateEngine: 'njk',
        htmlTemplateEngine: 'njk'
    };
};