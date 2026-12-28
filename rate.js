/* Standalone hourly rate calculator. Does not feed the estimator.
   First 8 hours straight, hours 9 to 12 at 1.5x, past 12 at 2x. */
function payHours(day,hours){const d=+day,h=+hours;if(!(d>0&&h>0&&h<=24))return null;
 const straight=Math.min(h,8),half=Math.max(0,Math.min(h,12)-8),dbl=Math.max(0,h-12),pay=straight+1.5*half+2*dbl,rate=d/pay;
 return{straight,half,dbl,pay,rate,x15:rate*1.5,x2:rate*2}}
if(typeof module!=="undefined")module.exports={payHours};
