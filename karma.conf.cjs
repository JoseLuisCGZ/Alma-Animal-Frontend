const webpack = require('webpack')
module.exports = function(config){config.set({
  frameworks:['jasmine','webpack'],
  files:['src/test/alma/**/*.spec.jsx',{pattern:'public/images/**/*',watched:false,included:false,served:true}],
  preprocessors:{'src/test/alma/**/*.spec.jsx':['webpack']},
  proxies:{'/images/':'/base/public/images/'},
  webpack:{mode:'development',devtool:'inline-source-map',resolve:{extensions:['.js','.jsx']},plugins:[new webpack.DefinePlugin({'import.meta.env.VITE_SPRING_API_URL':JSON.stringify('http://localhost:8080'),'import.meta.env.DEV':'true','import.meta.env.VITE_WHATSAPP_NUMBER':JSON.stringify('')})],module:{rules:[{test:/\.jsx?$/,exclude:/node_modules/,use:{loader:'babel-loader',options:{plugins:[['babel-plugin-istanbul',{exclude:['src/test/**']}]]}}},{test:/\.css$/,use:['style-loader','css-loader']},{test:/\.m?js$/,resolve:{fullySpecified:false}}]}},
  browsers:['ChromeHeadless'],reporters:['progress','coverage'],coverageReporter:{dir:'coverage',reporters:[{type:'html',subdir:'html'},{type:'text-summary'}]},singleRun:true,client:{jasmine:{random:false}}
})}
