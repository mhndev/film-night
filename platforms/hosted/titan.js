'use strict';
const tvPlatform=createTVPlatform({
 hosted:true,
 keys:{461:10009,179:10252},
 exit:()=>window.SmartTvA_API?.exit?window.SmartTvA_API.exit():window.close()
});
