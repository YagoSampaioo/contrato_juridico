import React, { useState, useEffect, useRef } from 'react';
import { Building2, FileText, Phone, Mail, CreditCard, Calendar, DollarSign, ChevronDown, Star, ArrowLeft } from 'lucide-react';

interface FormData {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  endereco: string;
  cep: string;
  telefone: string;
  email: string;
  valorParcela: string;
  valorTotal: string;
  quantidadeParcelas: string;
  diaRecorrencia: string;
  modoPagamento: string;
  plano: string;
  periodicidade: string;
}

interface ContractFormProps {
  formType: string;
  onBack: () => void;
}

const ContractForm: React.FC<ContractFormProps> = ({ formType, onBack }) => {
  const [formData, setFormData] = useState<FormData>({
    razaoSocial: '',
    nomeFantasia: '',
    cnpj: '',
    endereco: '',
    cep: '',
    telefone: '',
    email: '',
    valorParcela: '',
    valorTotal: '',
    quantidadeParcelas: '',
    diaRecorrencia: '',
    modoPagamento: '',
    plano: '',
    periodicidade: '',
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isPlanDropdownOpen, setIsPlanDropdownOpen] = useState(false);
  const [isPeriodicityDropdownOpen, setIsPeriodicityDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const periodicityDropdownRef = useRef<HTMLDivElement>(null);

  const planOptions = [
    { value: 'Silver', label: 'Silver', description: 'Plano Básico' },
    { value: 'Gold', label: 'Gold', description: 'Plano Intermediário' },
    { value: 'X', label: 'X', description: 'Plano Premium' }
  ];

  const periodicityOptions = [
    { value: 'mensal', label: 'Mensal', description: 'Cobrança mensal' },
    { value: 'trimestral', label: 'Trimestral', description: 'Cobrança a cada 3 meses' },
    { value: 'semestral', label: 'Semestral', description: 'Cobrança a cada 6 meses' },
    { value: 'anual', label: 'Anual', description: 'Cobrança anual' }
  ];

  const getFormTypeName = (type: string) => {
    const formTypes: { [key: string]: string } = {
      'mensalidade': 'Mensalidade (MMR)',
      'tcv': 'TCV',
      'growth-class': 'Growth Class',
      'bronze': 'Bronze',
      'contrato-sinal': 'Contrato de Sinal'
    };
    return formTypes[type] || 'Formulário';
  };

  // Fechar dropdowns quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsPlanDropdownOpen(false);
      }
      if (periodicityDropdownRef.current && !periodicityDropdownRef.current.contains(event.target as Node)) {
        setIsPeriodicityDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Máscaras de entrada
  const applyCNPJMask = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .slice(0, 18);
  };

  const applyPhoneMask = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{1})(\d{4})(\d{4})/, '$1 $2-$3')
      .slice(0, 16);
  };

  const applyCEPMask = (value: string) => {
    return value.replace(/\D/g, '').slice(0, 8);
  };

  const applyMoneyMask = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    const formattedValue = (Number(numericValue) / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return formattedValue === '0,00' ? '' : formattedValue;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    let maskedValue = value;
    
    switch (field) {
      case 'cnpj':
        maskedValue = applyCNPJMask(value);
        break;
      case 'telefone':
        maskedValue = applyPhoneMask(value);
        break;
      case 'cep':
        maskedValue = applyCEPMask(value);
        break;
      case 'valorParcela':
      case 'valorTotal':
        maskedValue = applyMoneyMask(value);
        break;
      case 'quantidadeParcelas':
      case 'diaRecorrencia':
        maskedValue = value.replace(/\D/g, '');
        break;
    }

    setFormData(prev => ({ ...prev, [field]: maskedValue }));
    
    // Limpar erro quando o campo é preenchido
    if (errors[field] && maskedValue) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.razaoSocial) newErrors.razaoSocial = 'Campo obrigatório';
    if (!formData.nomeFantasia) newErrors.nomeFantasia = 'Campo obrigatório';
    if (!formData.cnpj || formData.cnpj.length < 18) newErrors.cnpj = 'CNPJ inválido';
    if (!formData.endereco) newErrors.endereco = 'Campo obrigatório';
    if (!formData.cep || formData.cep.length < 8) newErrors.cep = 'CEP inválido';
    if (!formData.telefone || formData.telefone.length < 16) newErrors.telefone = 'Telefone inválido';
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.valorParcela) newErrors.valorParcela = 'Campo obrigatório';
    if (!formData.modoPagamento) newErrors.modoPagamento = 'Campo obrigatório';
    
    // Validações específicas por tipo de formulário
    if (formType === 'contrato-sinal') {
      // Para Contrato de Sinal, só validar valor do sinal (valorParcela)
      // Não validar valorTotal, quantidadeParcelas, diaRecorrencia
    } else {
      // Para outros tipos, validar todos os campos financeiros
      if (!formData.valorTotal) newErrors.valorTotal = 'Campo obrigatório';
      if (!formData.quantidadeParcelas) newErrors.quantidadeParcelas = 'Campo obrigatório';
      if (!formData.diaRecorrencia) newErrors.diaRecorrencia = 'Campo obrigatório';
    }
    
    // Só validar plano se não for Bronze nem Contrato de Sinal
    if (formType !== 'bronze' && formType !== 'contrato-sinal' && !formData.plano) {
      newErrors.plano = 'Campo obrigatório';
    }
    
    // Validar periodicidade apenas para TCV
    if (formType === 'tcv' && !formData.periodicidade) {
      newErrors.periodicidade = 'Campo obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      submitToWebhook();
    }
  };

  const submitToWebhook = async () => {
    try {
      // Preparar dados para envio
      const dataToSend = {
        tipo_formulario: formType,
        razao_social: formData.razaoSocial,
        nome_fantasia: formData.nomeFantasia,
        cnpj: formData.cnpj,
        endereco: formData.endereco,
        cep: formData.cep,
        telefone: formData.telefone,
        email: formData.email,
        valor_parcela: formData.valorParcela,
        modo_pagamento: formData.modoPagamento,
        ...(formType !== 'bronze' && formType !== 'contrato-sinal' && { plano: formData.plano }),
        ...(formType === 'tcv' && { periodicidade: formData.periodicidade }),
        ...(formType !== 'contrato-sinal' && {
          valor_total: formData.valorTotal,
          quantidade_parcelas: formData.quantidadeParcelas,
          dia_recorrencia: formData.diaRecorrencia
        }),
        timestamp: new Date().toISOString()
      };

      // Log dos dados para debug
      console.log('Dados sendo enviados:', dataToSend);

      // Enviar diretamente para o webhook
      const response = await fetch('https://webhook3.assessorialpha.com/webhook/juridico', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(dataToSend)
      });

      console.log('Status da resposta:', response.status);
      console.log('Headers da resposta:', response.headers);

      if (response.ok) {
        const responseData = await response.text();
        console.log('Resposta do webhook:', responseData);
        alert('Dados contratuais enviados com sucesso! Em breve entraremos em contato.');
        // Limpar formulário após envio bem-sucedido
        setFormData({
          razaoSocial: '',
          nomeFantasia: '',
          cnpj: '',
          endereco: '',
          cep: '',
          telefone: '',
          email: '',
          valorParcela: '',
          valorTotal: '',
          quantidadeParcelas: '',
          diaRecorrencia: '',
          modoPagamento: '',
          plano: '',
          periodicidade: '',
        });
      } else {
        const errorText = await response.text();
        console.error('Erro do webhook:', response.status, errorText);
        throw new Error(`Erro do servidor: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('Erro ao enviar dados:', error);
      alert(`Erro ao enviar os dados: ${error.message}. Tente novamente ou entre em contato conosco.`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-yellow-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center mb-6">
            <button
              onClick={onBack}
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors mr-4"
            >
              <ArrowLeft size={20} className="mr-2" />
              Voltar
            </button>
          </div>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-500 text-white rounded-full mb-4">
            <FileText size={28} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">DADOS CONTRATUAIS</h1>
          <h2 className="text-2xl font-semibold text-yellow-600 mb-2">ALPHA ASSESSORIA</h2>
          <div className="inline-block bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-medium">
            {getFormTypeName(formType)}
          </div>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Dados da Empresa */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center mb-6">
              <Building2 className="text-yellow-600 mr-3" size={24} />
              <h3 className="text-xl font-semibold text-gray-800">Dados da Empresa</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Razão Social do Estabelecimento *
                </label>
                <input
                  type="text"
                  value={formData.razaoSocial}
                  onChange={(e) => handleInputChange('razaoSocial', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                    errors.razaoSocial 
                      ? 'border-red-300 focus:border-red-500'
                      : 'border-gray-200 focus:border-yellow-500'
                  }`}
                  placeholder="Nome cadastrado no CNPJ"
                />
                {errors.razaoSocial && (
                  <p className="text-red-500 text-sm">{errors.razaoSocial}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Nome Fantasia *
                </label>
                <input
                  type="text"
                  value={formData.nomeFantasia}
                  onChange={(e) => handleInputChange('nomeFantasia', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                    errors.nomeFantasia 
                      ? 'border-red-300 focus:border-red-500'
                      : 'border-gray-200 focus:border-yellow-500'
                  }`}
                  placeholder="Nome do estabelecimento"
                />
                {errors.nomeFantasia && (
                  <p className="text-red-500 text-sm">{errors.nomeFantasia}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  CNPJ *
                </label>
                <input
                  type="text"
                  value={formData.cnpj}
                  onChange={(e) => handleInputChange('cnpj', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                    errors.cnpj 
                      ? 'border-red-300 focus:border-red-500'
                      : 'border-gray-200 focus:border-yellow-500'
                  }`}
                  placeholder="00.000.000/0001-00"
                />
                {errors.cnpj && (
                  <p className="text-red-500 text-sm">{errors.cnpj}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  CEP *
                </label>
                <input
                  type="text"
                  value={formData.cep}
                  onChange={(e) => handleInputChange('cep', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                    errors.cep 
                      ? 'border-red-300 focus:border-red-500'
                      : 'border-gray-200 focus:border-yellow-500'
                  }`}
                  placeholder="00000000"
                />
                {errors.cep && (
                  <p className="text-red-500 text-sm">{errors.cep}</p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Endereço Completo Atualizado (sem CEP) *
              </label>
              <input
                type="text"
                value={formData.endereco}
                onChange={(e) => handleInputChange('endereco', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                  errors.endereco 
                    ? 'border-red-300 focus:border-red-500'
                    : 'border-gray-200 focus:border-yellow-500'
                }`}
                placeholder="Rua, número, complemento, bairro, cidade, estado"
              />
              {errors.endereco && (
                <p className="text-red-500 text-sm mt-1">{errors.endereco}</p>
              )}
            </div>
          </div>

          {/* Seleção de Plano - Oculto para Bronze e Contrato de Sinal */}
          {formType !== 'bronze' && formType !== 'contrato-sinal' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center mb-6">
                <Star className="text-yellow-600 mr-3" size={24} />
                <h3 className="text-xl font-semibold text-gray-800">Seleção de Plano</h3>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Escolha seu Plano *
                </label>
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsPlanDropdownOpen(!isPlanDropdownOpen)}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none text-left flex items-center justify-between ${
                      errors.plano 
                        ? 'border-red-300 focus:border-red-500'
                        : 'border-gray-200 focus:border-yellow-500'
                    } ${formData.plano ? 'text-gray-900' : 'text-gray-500'}`}
                  >
                    <span>
                      {formData.plano ? planOptions.find(option => option.value === formData.plano)?.label : 'Selecione um plano'}
                    </span>
                    <ChevronDown 
                      className={`transform transition-transform ${isPlanDropdownOpen ? 'rotate-180' : ''}`} 
                      size={20} 
                    />
                  </button>
                  
                  {isPlanDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                      {planOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            handleInputChange('plano', option.value);
                            setIsPlanDropdownOpen(false);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-yellow-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium text-gray-900">{option.label}</div>
                          <div className="text-sm text-gray-500">{option.description}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {errors.plano && (
                  <p className="text-red-500 text-sm">{errors.plano}</p>
                )}
              </div>
            </div>
          )}

          {/* Periodicidade - Apenas para TCV */}
          {formType === 'tcv' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center mb-6">
                <Calendar className="text-yellow-600 mr-3" size={24} />
                <h3 className="text-xl font-semibold text-gray-800">Periodicidade do Plano</h3>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Escolha a Periodicidade *
                </label>
                <div className="relative" ref={periodicityDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsPeriodicityDropdownOpen(!isPeriodicityDropdownOpen)}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none text-left flex items-center justify-between ${
                      errors.periodicidade 
                        ? 'border-red-300 focus:border-red-500'
                        : 'border-gray-200 focus:border-yellow-500'
                    } ${formData.periodicidade ? 'text-gray-900' : 'text-gray-500'}`}
                  >
                    <span>
                      {formData.periodicidade ? periodicityOptions.find(option => option.value === formData.periodicidade)?.label : 'Selecione a periodicidade'}
                    </span>
                    <ChevronDown 
                      className={`transform transition-transform ${isPeriodicityDropdownOpen ? 'rotate-180' : ''}`} 
                      size={20} 
                    />
                  </button>
                  
                  {isPeriodicityDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                      {periodicityOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            handleInputChange('periodicidade', option.value);
                            setIsPeriodicityDropdownOpen(false);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-yellow-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium text-gray-900">{option.label}</div>
                          <div className="text-sm text-gray-500">{option.description}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {errors.periodicidade && (
                  <p className="text-red-500 text-sm">{errors.periodicidade}</p>
                )}
              </div>
            </div>
          )}

          {/* Dados de Contato */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center mb-6">
              <Phone className="text-yellow-600 mr-3" size={24} />
              <h3 className="text-xl font-semibold text-gray-800">Dados de Contato</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  DDD + Telefone *
                </label>
                <input
                  type="text"
                  value={formData.telefone}
                  onChange={(e) => handleInputChange('telefone', e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                    errors.telefone 
                      ? 'border-red-300 focus:border-red-500'
                      : 'border-gray-200 focus:border-yellow-500'
                  }`}
                  placeholder="(00) 9 0000-0000"
                />
                {errors.telefone && (
                  <p className="text-red-500 text-sm">{errors.telefone}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                      errors.email 
                        ? 'border-red-300 focus:border-red-500'
                        : 'border-gray-200 focus:border-yellow-500'
                    }`}
                    placeholder="seu@email.com"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email}</p>
                )}
              </div>
            </div>
          </div>

          {/* Dados Financeiros */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center mb-6">
              <DollarSign className="text-yellow-600 mr-3" size={24} />
              <h3 className="text-xl font-semibold text-gray-800">Dados Financeiros</h3>
            </div>
            
            {formType === 'contrato-sinal' ? (
              /* Seção específica para Contrato de Sinal */
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Valor do Sinal *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">R$</span>
                    <input
                      type="text"
                      value={formData.valorParcela}
                      onChange={(e) => handleInputChange('valorParcela', e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                        errors.valorParcela 
                          ? 'border-red-300 focus:border-red-500'
                          : 'border-gray-200 focus:border-yellow-500'
                      }`}
                      placeholder="5.000,00"
                    />
                  </div>
                  {errors.valorParcela && (
                    <p className="text-red-500 text-sm">{errors.valorParcela}</p>
                  )}
                </div>
              </div>
            ) : (
              /* Seção padrão para outros tipos */
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Valor da Parcela *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">R$</span>
                    <input
                      type="text"
                      value={formData.valorParcela}
                      onChange={(e) => handleInputChange('valorParcela', e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                        errors.valorParcela 
                          ? 'border-red-300 focus:border-red-500'
                          : 'border-gray-200 focus:border-yellow-500'
                      }`}
                      placeholder="2.500,00"
                    />
                  </div>
                  {errors.valorParcela && (
                    <p className="text-red-500 text-sm">{errors.valorParcela}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Valor Total do Contrato *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">R$</span>
                    <input
                      type="text"
                      value={formData.valorTotal}
                      onChange={(e) => handleInputChange('valorTotal', e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                        errors.valorTotal 
                          ? 'border-red-300 focus:border-red-500'
                          : 'border-gray-200 focus:border-yellow-500'
                      }`}
                      placeholder="10.000,00"
                    />
                  </div>
                  {errors.valorTotal && (
                    <p className="text-red-500 text-sm">{errors.valorTotal}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Parcelamento em quantas vezes? *
                  </label>
                  <input
                    type="text"
                    value={formData.quantidadeParcelas}
                    onChange={(e) => handleInputChange('quantidadeParcelas', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                      errors.quantidadeParcelas 
                        ? 'border-red-300 focus:border-red-500'
                        : 'border-gray-200 focus:border-yellow-500'
                    }`}
                    placeholder="12"
                  />
                  {errors.quantidadeParcelas && (
                    <p className="text-red-500 text-sm">{errors.quantidadeParcelas}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Dia de Recorrência da Cobrança *
                  </label>
                  <input
                    type="text"
                    value={formData.diaRecorrencia}
                    onChange={(e) => handleInputChange('diaRecorrencia', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg border-2 transition-colors focus:outline-none ${
                      errors.diaRecorrencia 
                        ? 'border-red-300 focus:border-red-500'
                        : 'border-gray-200 focus:border-yellow-500'
                    }`}
                    placeholder="15"
                  />
                  {errors.diaRecorrencia && (
                    <p className="text-red-500 text-sm">{errors.diaRecorrencia}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Método de Pagamento */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center mb-6">
              <CreditCard className="text-yellow-600 mr-3" size={24} />
              <h3 className="text-xl font-semibold text-gray-800">Método de Pagamento</h3>
            </div>
            
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Modo de Pagamento *
              </label>
              <div className="grid md:grid-cols-3 gap-4">
                {['Pix', 'Cartão de Crédito', 'Cartão de Débito'].map((option) => (
                  <label key={option} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="modoPagamento"
                      value={option}
                      checked={formData.modoPagamento === option}
                      onChange={(e) => handleInputChange('modoPagamento', e.target.value)}
                      className="sr-only"
                    />
                    <div className={`p-4 rounded-lg border-2 text-center transition-all ${
                      formData.modoPagamento === option
                        ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <span className="font-medium">{option}</span>
                    </div>
                  </label>
                ))}
              </div>
              {errors.modoPagamento && (
                <p className="text-red-500 text-sm mt-2">{errors.modoPagamento}</p>
              )}
            </div>
          </div>

          {/* Botão de Envio */}
          <div className="text-center">
            <button
              type="submit"
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-4 px-8 rounded-lg shadow-lg transform transition-all duration-200 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-yellow-300"
            >
              Enviar Dados Contratuais
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContractForm;