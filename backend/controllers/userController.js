import User from "../models/userModel.js";
import asyncHandler from "../middlewares/asyncHandler.js";
import bcrypt from "bcryptjs";
import createToken from "../utils/createToken.js";

async function authenticateStore(req, res, register) {
  const {email, password, username} = req.body || {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" ||
      !password || (register && (typeof username !== "string" || !username.trim()))) {
    return res.status(400).json({message:"Complete all fields."});
  }
  const address = email.trim().toLowerCase();
  const existing = await User.findOne({email:address});
  function session(user) {
    const {_id, username, email, isAdmin} = user;
    createToken(res, _id);
    return res.json({_id, username, email, isAdmin});
  }
  // Keep pre-existing local identities separate from new cloud accounts.
  if (existing && !existing.supabaseId) {
    if (!register && await bcrypt.compare(password, existing.password)) return session(existing);
    return res.status(400).json({message:"Check your email and password or sign in to your existing account."});
  }
  const path = register ? "signup" : "token?grant_type=password";
  const payload = {email:address, password};
  if (register) payload.data = {username:username.trim().slice(0,80)};
  let response, result;
  try {
    response = await fetch(process.env.SUPABASE_URL+"/auth/v1/"+path, {
      method:"POST", headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},
      body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)
    });
    result = await response.json();
  } catch {
    return res.status(503).json({message:"Authentication service unavailable. Please try again."});
  }
  if (!response.ok) return res.status(response.status).json({
    message:result.msg || result.error_description || result.message || "Sign-in failed."
  });
  if (register && !result.access_token) return res.status(202).json({confirmationRequired:true});
  const identity = result.user;
  if (!result.access_token || !identity?.id || !identity.email_confirmed_at || identity.email?.toLowerCase() !== address)
    return res.status(403).json({message:"Confirm your email before signing in."});
  if (existing && existing.supabaseId !== identity.id)
    return res.status(409).json({message:"Store profile conflict. Contact support."});
  const name = identity.user_metadata?.username;
  const profile = await User.findOneAndUpdate({supabaseId:identity.id},
    {$set:{email:address},$setOnInsert:{username:typeof name==="string" && name.trim()?name.trim().slice(0,80):address.split("@")[0],isAdmin:false}},
    {upsert:true,new:true,runValidators:true});
  return session(profile);
}
const createUser = asyncHandler((req,res)=>authenticateStore(req,res,true));
const loginUser = asyncHandler((req,res)=>authenticateStore(req,res,false));

const logoutCurrentUser = asyncHandler(async (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({ message: "Logged out successfully" });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select("-password");
  res.json(users);
});

const getCurrentUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
    });
  } else {
    res.status(404);
    throw new Error("User not found.");
  }
});

const updateCurrentUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.username = req.body.username || user.username;
    if (user.supabaseId && ((req.body.email && req.body.email !== user.email) || req.body.password)) return res.status(400).json({message:"Email and password changes are managed by Supabase."});
    user.email = req.body.email || user.email;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(req.body.password, salt);
      user.password = hashedPassword;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

const deleteUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    if (user.isAdmin) {
      res.status(400);
      throw new Error("Cannot delete admin user");
    }

    await User.deleteOne({ _id: user._id });
    res.json({ message: "User removed" });
  } else {
    res.status(404);
    throw new Error("User not found.");
  }
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (user) {
    res.json(user);
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

const updateUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.username = req.body.username || user.username;
    if (user.supabaseId && ((req.body.email && req.body.email !== user.email) || req.body.password)) return res.status(400).json({message:"Email and password changes are managed by Supabase."});
    user.email = req.body.email || user.email;
    user.isAdmin = Boolean(req.body.isAdmin);

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

export {
  createUser,
  loginUser,
  logoutCurrentUser,
  getAllUsers,
  getCurrentUserProfile,
  updateCurrentUserProfile,
  deleteUserById,
  getUserById,
  updateUserById,
};

