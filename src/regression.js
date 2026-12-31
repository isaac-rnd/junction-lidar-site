export const sets=[
 {name:'42 held-out images',total:96,standard:[20,23],Expanded:[35,15,2],Dual:[36,20,2],
  note:'Recordings 4 and 6 were reserved from the validation split. Neither was used for fitting or tuning.'},
 {name:'156 earlier images',total:431,standard:[105,29],Expanded:[92,7,26],Dual:[129,15,21],
  note:'Eight previously evaluated test recordings. These results revisit an existing benchmark.'},
 {name:'80 earlier images',total:360,standard:[66,20],Expanded:[120,33,4],Dual:[127,35,4],
  note:'Three test recordings previously used for the v0.16.0 comparison.'}
]
export function compareModel(group,model){
 const {standard,total}=group,[detected,extra,lost]=group[model]
 const retained=standard[0]-lost, gained=detected-retained
 return {retained,gained,lost,missed:total-detected-lost,extra,total,detected,
  precision:(100*detected/(detected+extra)).toFixed(1),recall:(100*detected/total).toFixed(1)}
}
