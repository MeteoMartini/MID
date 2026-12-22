'use strict';
const upstream=require('plist-upstream');
module.exports={
 parse(input){return upstream.parse(input,{bigint:false,operations:{createData:bytes=>Buffer.from(bytes)}});},
 build:upstream.build,
};
