import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
    username : {
        type : String,
        required : true,
        unique : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true,
        minLength : 6
    },
    profileImage : {
        type : String,
        default : ""
    }
},
{ timestamps : true }
)

// hash password before saving user to db

userSchema.pre("save" , async function(next) {

    // If userd doent want to change or add the pass then it will work (Like if user wants only username update then it will not need to salt the password)
    if(!this.isModified("password")) return next();

    const salt = await bcrypt.genSalt(10);          // salt the password linit shoudl be also increase
    // In current user entered password below
    this.password = await bcrypt.hash(this.password, salt);

    next()
})


// Compare the password function

userSchema.methods.comparePassword = async function(userPassword) {

    return await bcrypt.compare(userPassword , this.password);
}

const User = mongoose.model("user",userSchema);

export default User;