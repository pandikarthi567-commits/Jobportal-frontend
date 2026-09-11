import React,{useEffect,useState} from "react";
import { BASE_URL } from "../../utils/apiPaths";
import axios from "axios";
import { useParams } from "react-router-dom";

// BASE_URL from apiPaths.js

const IndustryPage=()=>{

const {industry}=useParams();
const [companies,setCompanies]=useState([]);

useEffect(()=>{

const fetchCompanies=async()=>{

const res=await axios.get(`${BASE_URL}/api/recruiter/industry-companies?industry=${industry}`);

setCompanies(res.data);

};

fetchCompanies();

},[industry]);

return(

<div className="min-h-screen bg-dark-2 p-10">

<h1 className="text-3xl text-white mb-10">
{industry} Companies
</h1>

<div className="grid md:grid-cols-3 gap-6">

{companies.map((company)=>(
<div
key={company._id}
className="rounded-3xl border border-white/10 bg-white/4 p-6"
>

<img
src={`${BASE_URL}${company.logo}`}
className="w-16 h-16 object-contain mb-4"
/>

<h3 className="text-white text-xl font-semibold">
{company.companyName}
</h3>

<p className="text-slate-400">
{company.employeesRange}
</p>

</div>
))}

</div>

</div>

);

};

export default IndustryPage;
