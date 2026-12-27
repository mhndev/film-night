'use strict';
// Default for the signed Samsung widget and the offline desktop preview.
// Other web builds replace only this file with their registered adapter.
const tvPlatform=createTVPlatform({
 target:window.tizen?'samsung':'preview',
 connected:()=>!!window.tizen,
 introduceSync:()=>!!window.tizen,
 animatePreview:()=>!!window.tizen,
 quickTest:false,
 registerKey:name=>window.tizen?.tvinputdevice.registerKey(name),
 exit:()=>window.tizen?.application.getCurrentApplication().exit()
});
