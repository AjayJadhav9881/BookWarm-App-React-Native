import mongoose from 'mongoose'

export const connectDb = async() =>{
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI)
        console.log(`Hostname is : ${conn.connection.host}`)        // to find which host is active or connect to db
    } catch (error) {
        console.log('Error connecting to database' , error)
        process.exit(1);        // exit with failure
    }
}