'use strict';
const Service=require('webos-service');
const {CookieJar}=require('tough-cookie');
const service=new Service(require('./package.json').name);
const load=require('./provider').client(require('https'),new CookieJar());
service.register('request',message=>{
 load(message.sender,message.payload).then(
  text=>message.respond({returnValue:true,text}),
  ()=>message.respond({returnValue:false,errorCode:1,errorText:'Movie page unavailable'})
 )
});
