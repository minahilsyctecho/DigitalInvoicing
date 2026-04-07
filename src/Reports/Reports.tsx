import React from 'react';
import { Viewer } from "@mescius/activereportsjs-react";
import './Reports.css'
import { useParams } from 'react-router-dom';


const Reports: React.FC = () => {
  const { fileName } = useParams<{ fileName: string }>(); 

  
  return (
    
    <div id='viewer-host'>
        <Viewer report={{ Uri: fileName }} />
    </div>
    

   
  );
}

export default Reports;
