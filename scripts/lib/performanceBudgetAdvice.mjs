// Advisory arithmetic only. Never used as a gate limit or release authorization.
export function budgetObservation(scope,metric,measured,limit,unit='bytes'){
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 const row={scope,metric,unit,measured:valid(measured)?measured:null,limit:valid(limit)?limit:null,
  state:'EVIDENCE_INVALID',excess:null,minimumMeasuredLimit:null,illustrativeReviewLimit:null};
 if(!valid(measured)||!valid(limit))return row;
 row.excess=Math.max(0,measured-limit);
 row.state=row.excess?'RECALIBRATION_REVIEW_REQUIRED':'WITHIN_EXISTING_LIMIT';
 if(row.excess){
  row.minimumMeasuredLimit=measured;
  // Illustrative 0.25% reserve (one asset for count); real variance and UX decide the actual cap.
  const proposed=measured+(unit==='count'?1:Math.max(1,Math.ceil(measured/400)));
  if(valid(proposed))row.illustrativeReviewLimit=proposed;
 }
 return row;
}
export function budgetReviewReport(rows){
 return {schema:'mid.performance-budget-review.v1',reviewOnly:true,limitChangeAuthorized:false,
  releaseAuthorized:false,observations:rows};
}
export function printBudgetReview(rows){
 console.log('MID_BUDGET_CALIBRATION '+JSON.stringify(budgetReviewReport(rows)));
}
