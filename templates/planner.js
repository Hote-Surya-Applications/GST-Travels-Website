function estimate(x){
 const money=v=>'₹'+(v*trip.people).toLocaleString('en-IN')
 return x.price?'Group estimate · '+money(x.price)+(x.high?' – '+money(x.high):''):'Price on request'
}
