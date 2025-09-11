import React, { useState } from 'react';
import FormTypeSelector from './components/FormTypeSelector';
import ContractForm from './components/ContractForm';

function App() {
  const [selectedFormType, setSelectedFormType] = useState<string | null>(null);

  const handleFormTypeSelect = (formType: string) => {
    setSelectedFormType(formType);
  };

  const handleBackToSelection = () => {
    setSelectedFormType(null);
  };

  return (
    <div className="App">
      {!selectedFormType ? (
        <FormTypeSelector onSelectFormType={handleFormTypeSelect} />
      ) : (
        <ContractForm 
          formType={selectedFormType} 
          onBack={handleBackToSelection}
        />
      )}
    </div>
  );
}

export default App;