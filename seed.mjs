import mongoose from 'mongoose'
import Category from './backend/models/categoryModel.js'
import Product from './backend/models/productModel.js'
const rows=[
['Arc One Headphones',249,12,'Soft over-ear cushions, active noise cancellation and 40 hours of wireless playback in a matte black finish.'],
['Air Mini Earbuds',129,26,'Pocket-sized wireless earbuds in warm ivory with touch controls and a rechargeable case.'],
['Pulse Go Speaker',89,18,'A portable Bluetooth speaker with a textured orange shell, carry loop and 12-hour battery.'],
['Orbit 33 Turntable',399,6,'A walnut-finish belt-drive turntable with a built-in phono preamp for 33 and 45 RPM records.'],
['Type 60 Keyboard',109,14,'Compact mechanical keyboard with blank cream keycaps, tactile switches and a bright orange Escape key.'],
['Glide Wireless Mouse',59,23,'A contoured graphite mouse with a metal scroll wheel, two thumb buttons and adjustable sensitivity.'],
['Dome Desk Lamp',79,15,'A sage green shade directs warm light onto your desk. Turn the brass dial to adjust brightness.'],
['Tempo Flip Clock',49,10,'A retro desktop clock with oversized cream numerals, an orange case and a mechanical flip display.']
]
if(!/127\.0\.0\.1|localhost/.test(process.env.MONGO_URI)) throw Error('Local database required')
await mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:5000})
try {
for(const i of [3,7,1,5,2,6,4,0]){
const [name,price,quantity,description]=rows[i]
const brand=i<4?'Soundform':i<6?'Forma':'Studio Noon'
const category=await Category.findOneAndUpdate({name:i<4?'Audio':i<6?'Computer Accessories':'Desk Decor'},{$setOnInsert:{name:i<4?'Audio':i<6?'Computer Accessories':'Desk Decor'}},{upsert:true,new:true})
const image='/uploads/portfolio-'+i+'.jpg'
if(!await Product.exists({name,brand}))await Product.create({name,brand,quantity,countInStock:quantity,category:category._id,image,price,description})
}

console.log("Sample catalog ready")
}finally{await mongoose.disconnect()}
