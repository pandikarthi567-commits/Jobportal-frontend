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

<div className="portal-page min-h-screen bg-panel p-10">

<h1 className="text-3xl text-fg mb-10">
{industry} Companies
</h1>

<div className="grid md:grid-cols-3 gap-6">

{companies.map((company)=>(
<div
key={company._id}
className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6"
>

<img
src={`${BASE_URL}${company.logo}`}
className="w-16 h-16 object-contain mb-4"
/>

<h3 className="text-fg text-xl font-semibold">
{company.companyName}
</h3>

<p className="text-muted">
{company.employeesRange}
</p>

</div>
))}

</div>

</div>

);

};

export default IndustryPage;
