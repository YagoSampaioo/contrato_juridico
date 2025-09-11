import React from 'react';
import { FileText, DollarSign, TrendingUp, Award, Handshake, ChevronRight } from 'lucide-react';

interface FormType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

interface FormTypeSelectorProps {
  onSelectFormType: (formType: string) => void;
}

const FormTypeSelector: React.FC<FormTypeSelectorProps> = ({ onSelectFormType }) => {
  const formTypes: FormType[] = [
    {
      id: 'mensalidade',
      name: 'Mensalidade (MMR)',
      description: 'Contrato de mensalidade recorrente',
      icon: <DollarSign size={32} />,
      color: 'text-green-600',
      bgColor: 'bg-green-50 border-green-200 hover:bg-green-100'
    },
    {
      id: 'tcv',
      name: 'TCV',
      description: 'Total Contract Value',
      icon: <FileText size={32} />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 border-blue-200 hover:bg-blue-100'
    },
    {
      id: 'growth-class',
      name: 'Growth Class',
      description: 'Programa de crescimento empresarial',
      icon: <TrendingUp size={32} />,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 border-purple-200 hover:bg-purple-100'
    },
    {
      id: 'bronze',
      name: 'Bronze',
      description: 'Plano Bronze de assessoria',
      icon: <Award size={32} />,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 border-amber-200 hover:bg-amber-100'
    },
    {
      id: 'contrato-sinal',
      name: 'Contrato de Sinal',
      description: 'Contrato com pagamento de sinal',
      icon: <Handshake size={32} />,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 border-orange-200 hover:bg-orange-100'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-yellow-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-500 text-white rounded-full mb-6">
            <FileText size={36} />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">ALPHA ASSESSORIA</h1>
          <h2 className="text-2xl font-semibold text-yellow-600 mb-2">Selecione o Tipo de Formulário</h2>
          <p className="text-gray-600 text-lg">Escolha o tipo de contrato que deseja preencher</p>
        </div>

        {/* Grid de Opções */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {formTypes.map((formType) => (
            <button
              key={formType.id}
              onClick={() => onSelectFormType(formType.id)}
              className={`group relative p-8 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-yellow-300 ${formType.bgColor}`}
            >
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${formType.color} bg-white shadow-lg group-hover:shadow-xl transition-shadow`}>
                  {formType.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-gray-900">
                  {formType.name}
                </h3>
                <p className="text-gray-600 mb-4 group-hover:text-gray-700">
                  {formType.description}
                </p>
                <div className="flex items-center justify-center text-yellow-600 group-hover:text-yellow-700 transition-colors">
                  <span className="font-medium">Selecionar</span>
                  <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-gray-500 text-sm">
            Todos os formulários são seguros e seus dados são protegidos
          </p>
        </div>
      </div>
    </div>
  );
};

export default FormTypeSelector;
