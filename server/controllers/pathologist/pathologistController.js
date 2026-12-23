import mongoose from "mongoose";
import Pathologist from "../../models/pathologistModel.js";
import PathologyAppointment from "../../models/pathologyAppointmentModel.js";
import PathologyTest from "../../models/pathologyTestModel.js";
import User from "../../models/userModel.js";

const becomePathologist = async (req, res) => {
  let userId = req.user.id;

  const {
    email,
    phone,
    laboratoryName,
    laboratoryAddress,
    experience,
    qualification,
    specialization,
    consultationFee,
    workingHours,
    workingDays,
  } = req.body;

  if (
    !email ||
    !phone ||
    !laboratoryName ||
    !laboratoryAddress ||
    !experience ||
    !qualification ||
    !specialization ||
    !consultationFee ||
    !workingHours ||
    !workingDays
  ) {
    res.status(409);
    throw new Error("Please Fill All The Details...");
  }

  const newPathologist = await Pathologist.create({
    user: userId,
    email,
    phone,
    laboratoryName,
    laboratoryAddress,
    experience,
    qualification,
    specialization,
    consultationFee,
    workingHours,
    workingDays,
  });

  if (!newPathologist) {
    res.status(409);
    throw new Error("Pathologist Not Created...");
  }

  res.status(201).json(newPathologist);
};

const addPathologyTest = async (req, res) => {
  const userId = req.user.id;
  const user = await User.findById(userId);

  if (!user) {
    res.status(404);
    throw new Error("No User Found..");
  }

  if (user.userType !== "PATHOLOGIST") {
    res.status(401);
    throw new Error("You Are Not Pathologist");
  }

  const pathologist = await Pathologist.findOne({ user: user._id });

  const { title, description, price } = req.body;

  if (!title || !description || !price) {
    res.status(409);
    throw new Error("Please Fill All The Details..");
  }

  const pathologyTest = await PathologyTest.create({
    pathologist: pathologist._id,
    title,
    description,
    price,
  });

  if (!pathologyTest) {
    res.status(409);
    throw new Error("Pathology Test Not Added..");
  }

  res.status(201).json(pathologyTest);
};

const getALlAppointments = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId);

  if (!user) {
    res.status(404);
    throw new Error("No User Found..");
  }

  if (user.userType !== "PATHOLOGIST") {
    res.status(401);
    throw new Error("You Are Not Pathologist");
  }

  const pathologist = await Pathologist.findOne({ user: user._id });

  const appointments = await PathologyAppointment.find({
    pathologist: pathologist._id,
  })
    .populate("user")
    .populate("pathologyTest");

  if (!appointments) {
    res.status(404);
    throw new Error("No Appointments Found...");
  }

  res.status(200).json(appointments);
};

const bookTest = async (req, res) => {
  let userId = req.user.id;
  let pid = req.params.pid;

  const { pathologyTest } = req.body;

  if (!pathologyTest) {
    res.status(409);
    throw new Error("Add Pathology Test..");
  }

  if (!mongoose.Types.ObjectId.isValid(pid)) {
    res.status(404);
    throw new Error("Pathologist Does Not Exist..");
  }

  if (!mongoose.Types.ObjectId.isValid(pathologyTest)) {
    res.status(409);
    throw new Error("Add Pathology Test..");
  }

  const pathologist = await Pathologist.findById(pid);

  if (!pathologist) {
    res.status(404);
    throw new Error("Pathologist Does Not Exist..");
  }

  if (!pathologist.isVerified) {
    res.status(409);
    throw new Error("Pathologist Is Not Verified Yet...");
  }

  const offeredTest = await PathologyTest.findOne({
    _id: pathologyTest,
    pathologist: pid,
  });
  if (!offeredTest) {
    res.status(404);
    throw new Error("This Test Is Not Offered By This Pathologist..");
  }

  const testBooking = new PathologyAppointment({
    user: userId,
    pathologist: pid,
    pathologyTest: pathologyTest,
  });

  await testBooking.save();
  await testBooking.populate("user");
  await testBooking.populate("pathologist");
  await testBooking.populate("pathologyTest");

  if (!testBooking) {
    res.status(409);
    throw new Error("Pathology Test Is Not Booked...");
  }

  res.status(201).json(testBooking);
};

const updateAppointment = async (req, res) => {
  const appointmentId = req.params.aid;
  const appointment =
    await PathologyAppointment.findById(appointmentId).populate("pathologist");

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment Does Not Exist...");
  }

  const isPatient =
    String(appointment.user._id ?? appointment.user) === String(req.user.id);
  const isProvider =
    String(appointment.pathologist?.user) === String(req.user.id);

  if (!isPatient && !isProvider) {
    res.status(403);
    throw new Error("You Are Not Allowed To Access This Appointment...");
  }

  const { status } = req.body;

  if (!["pending", "delivered", "cancelled"].includes(status)) {
    res.status(409);
    throw new Error("Invalid Status...");
  }

  if (!isProvider && isPatient && status !== "cancelled") {
    res.status(409);
    throw new Error("Invalid Status...");
  }

  const updatedAppointment = await PathologyAppointment.findByIdAndUpdate(
    appointmentId,
    { status },
    { new: true, runValidators: true },
  );

  if (!updatedAppointment) {
    res.status(409);
    throw new Error("Appointment Is Not Updated...");
  }

  res.status(200).json(updatedAppointment);
};

const getAllPathologists = async (req, res) => {
  const pathologist = await Pathologist.find({ isVerified: true }).populate(
    "user",
  );

  if (!pathologist) {
    res.status(404);
    throw new Error("Pathologist Does Not Exist..");
  }

  res.status(200).json(pathologist);
};

const getAllPathologyTests = async (req, res) => {
  const tests = await PathologyTest.find().populate({
    path: "pathologist",
    match: { isVerified: true },
  });

  const verifiedTests = tests.filter((test) => test.pathologist);

  res.status(200).json(verifiedTests);
};

const getAppointment = async (req, res) => {
  const appointmentId = req.params.aid;
  const appointment = await PathologyAppointment.findById(appointmentId)
    .populate("user")
    .populate("pathologist")
    .populate("pathologyTest");

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment Does Not Exist...");
  }

  const isPatient =
    String(appointment.user._id ?? appointment.user) === String(req.user.id);
  const isProvider =
    String(appointment.pathologist?.user) === String(req.user.id);

  if (!isPatient && !isProvider) {
    res.status(403);
    throw new Error("You Are Not Allowed To Access This Appointment...");
  }

  res.status(200).json(appointment);
};

const getMyAppointments = async (req, res) => {
  const userId = req.user._id ?? req.user.id;

  const appointments = await PathologyAppointment.find({ user: userId })
    .populate("pathologist")
    .populate("pathologyTest")
    .sort({ createdAt: -1 });

  return res.status(200).json(appointments ?? []);
};

const pathologistController = {
  becomePathologist,
  addPathologyTest,
  bookTest,
  getALlAppointments,
  getMyAppointments,
  updateAppointment,
  getAppointment,
  getAllPathologists,
  getAllPathologyTests,
};

export default pathologistController;
