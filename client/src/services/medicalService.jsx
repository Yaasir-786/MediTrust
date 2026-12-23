import axios from "axios";

const fetchData = async () => {
  const responseForMedicines = await axios.get("/api/products");
  const responseForDoctors = await axios.get("/api/doctor");
  const responseForPathologist = await axios.get("/api/pathologist");
  const responseForTests = await axios.get("/api/pathologist/tests");

  const medicines = [...responseForMedicines.data].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  const doctors = responseForDoctors.data;
  const pathologist = responseForPathologist.data;
  const tests = responseForTests.data;

  return {
    medicines,
    doctors: doctors,
    pathologist: pathologist,
    tests: tests,
  };
};

const fetchProduct = async (pid) => {
  const response = await axios.get(`/api/products/${pid}`);
  return response.data;
};

const medicalService = { fetchData, fetchProduct };

export default medicalService;
