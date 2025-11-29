import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import './Profile.css';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({});
  const [loading, setLoading] = useState(false);

  // Dados pessoais
  const [personalData, setPersonalData] = useState({
    name: '',
    email: '',
    phone: '',
    cpf: '',
    birthdate: ''
  });

  // Endereço
  const [addressData, setAddressData] = useState({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: ''
  });

  // Senha
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Foto de perfil
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  // Método de pagamento
  const [paymentMethod, setPaymentMethod] = useState({
    type: 'credit',
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });

  useEffect(() => {
    if (user) {
      setPersonalData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        cpf: user.cpf || '',
        birthdate: user.birthdate || ''
      });
      setAddressData(user.address || {
        cep: '',
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: ''
      });
      setPreviewImage(user.profileImage || null);
      setPaymentMethod(user.paymentMethod || {
        type: 'credit',
        cardNumber: '',
        cardName: '',
        expiryDate: '',
        cvv: ''
      });
    }
  }, [user]);

  const showSuccessModal = (message) => {
    setModalConfig({
      title: 'Sucesso!',
      message,
      onConfirm: () => setShowModal(false)
    });
    setShowModal(true);
  };

  const showErrorModal = (message) => {
    setModalConfig({
      title: 'Erro',
      message,
      onConfirm: () => setShowModal(false)
    });
    setShowModal(true);
  };

  const handlePersonalDataSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/users/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          ...personalData
        }),
      });

      const data = await response.json();

      if (response.ok) {
        updateUser(data.user);
        showSuccessModal('Dados pessoais atualizados com sucesso!');
      } else {
        showErrorModal(data.message || 'Erro ao atualizar dados pessoais.');
      }
    } catch (error) {
      showErrorModal('Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/users/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          address: addressData
        }),
      });

      const data = await response.json();

      if (response.ok) {
        updateUser(data.user);
        showSuccessModal('Endereço atualizado com sucesso!');
      } else {
        showErrorModal(data.message || 'Erro ao atualizar endereço.');
      }
    } catch (error) {
      showErrorModal('Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showErrorModal('As senhas não coincidem.');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showErrorModal('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/users/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        showSuccessModal('Senha alterada com sucesso!');
      } else {
        showErrorModal(data.message || 'Erro ao alterar senha.');
      }
    } catch (error) {
      showErrorModal('Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Verificar tamanho do arquivo (máx 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showErrorModal('A imagem deve ter no máximo 5MB.');
        return;
      }
      
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        // Redimensionar imagem
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxSize = 400;
          let width = img.width;
          let height = img.height;
          
          if (width > height) {
            if (width > maxSize) {
              height *= maxSize / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width *= maxSize / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          const resizedImage = canvas.toDataURL('image/jpeg', 0.8);
          setPreviewImage(resizedImage);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!previewImage) return;

    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/users/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          profileImage: previewImage
        }),
      });

      const data = await response.json();

      if (response.ok) {
        updateUser(data.user);
        setProfileImage(null);
        showSuccessModal('Foto de perfil atualizada com sucesso!');
      } else {
        showErrorModal(data.error || 'Erro ao atualizar foto de perfil.');
      }
    } catch (error) {
      showErrorModal('Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentMethodSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/users/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          paymentMethod
        }),
      });

      const data = await response.json();

      if (response.ok) {
        updateUser(data.user);
        showSuccessModal('Método de pagamento atualizado com sucesso!');
      } else {
        showErrorModal(data.message || 'Erro ao atualizar método de pagamento.');
      }
    } catch (error) {
      showErrorModal('Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return value;
  };

  const formatCPF = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    return value;
  };

  const formatCEP = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 8) {
      return numbers.replace(/(\d{5})(\d{3})/, '$1-$2');
    }
    return value;
  };

  const formatCardNumber = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 16) {
      return numbers.replace(/(\d{4})(?=\d)/g, '$1 ');
    }
    return value;
  };

  const formatExpiryDate = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 4) {
      return numbers.replace(/(\d{2})(\d{2})/, '$1/$2');
    }
    return value;
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <h1>Meu Perfil</h1>
          <p>Gerencie suas informações pessoais e preferências</p>
        </div>

        <div className="profile-content">
          <div className="profile-sidebar">
            <div className="profile-avatar">
              <div className="avatar-preview">
                {previewImage ? (
                  <img src={previewImage} alt="Perfil" />
                ) : (
                  <span className="avatar-placeholder">👤</span>
                )}
              </div>
              <input
                type="file"
                id="profile-image"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="profile-image" className="btn-upload">
                📷 Alterar Foto
              </label>
              {previewImage && previewImage !== user.profileImage && (
                <button 
                  className="btn-save-image" 
                  onClick={handleImageUpload}
                  disabled={loading}
                >
                  💾 Salvar Foto
                </button>
              )}
            </div>

            <nav className="profile-nav">
              <button
                className={`nav-item ${activeTab === 'personal' ? 'active' : ''}`}
                onClick={() => setActiveTab('personal')}
              >
                👤 Dados Pessoais
              </button>
              <button
                className={`nav-item ${activeTab === 'address' ? 'active' : ''}`}
                onClick={() => setActiveTab('address')}
              >
                📍 Endereço
              </button>
              <button
                className={`nav-item ${activeTab === 'password' ? 'active' : ''}`}
                onClick={() => setActiveTab('password')}
              >
                🔒 Senha
              </button>
              <button
                className={`nav-item ${activeTab === 'payment' ? 'active' : ''}`}
                onClick={() => setActiveTab('payment')}
              >
                💳 Pagamento
              </button>
            </nav>
          </div>

          <div className="profile-main">
            {activeTab === 'personal' && (
              <form className="profile-form" onSubmit={handlePersonalDataSubmit}>
                <h2>Dados Pessoais</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Nome Completo</label>
                    <input
                      type="text"
                      value={personalData.name}
                      onChange={(e) => setPersonalData({ ...personalData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>E-mail</label>
                    <input
                      type="email"
                      value={personalData.email}
                      onChange={(e) => setPersonalData({ ...personalData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Telefone</label>
                    <input
                      type="text"
                      value={personalData.phone}
                      onChange={(e) => setPersonalData({ ...personalData, phone: formatPhone(e.target.value) })}
                      placeholder="(00) 00000-0000"
                      maxLength="15"
                    />
                  </div>
                  <div className="form-group">
                    <label>CPF</label>
                    <input
                      type="text"
                      value={personalData.cpf}
                      onChange={(e) => setPersonalData({ ...personalData, cpf: formatCPF(e.target.value) })}
                      placeholder="000.000.000-00"
                      maxLength="14"
                    />
                  </div>
                  <div className="form-group">
                    <label>Data de Nascimento</label>
                    <input
                      type="date"
                      value={personalData.birthdate}
                      onChange={(e) => setPersonalData({ ...personalData, birthdate: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? '⏳ Salvando...' : '💾 Salvar Alterações'}
                </button>
              </form>
            )}

            {activeTab === 'address' && (
              <form className="profile-form" onSubmit={handleAddressSubmit}>
                <h2>Endereço</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label>CEP</label>
                    <input
                      type="text"
                      value={addressData.cep}
                      onChange={(e) => setAddressData({ ...addressData, cep: formatCEP(e.target.value) })}
                      placeholder="00000-000"
                      maxLength="9"
                    />
                  </div>
                  <div className="form-group">
                    <label>Rua</label>
                    <input
                      type="text"
                      value={addressData.street}
                      onChange={(e) => setAddressData({ ...addressData, street: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Número</label>
                    <input
                      type="text"
                      value={addressData.number}
                      onChange={(e) => setAddressData({ ...addressData, number: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Complemento</label>
                    <input
                      type="text"
                      value={addressData.complement}
                      onChange={(e) => setAddressData({ ...addressData, complement: e.target.value })}
                      placeholder="Opcional"
                    />
                  </div>
                  <div className="form-group">
                    <label>Bairro</label>
                    <input
                      type="text"
                      value={addressData.neighborhood}
                      onChange={(e) => setAddressData({ ...addressData, neighborhood: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Cidade</label>
                    <input
                      type="text"
                      value={addressData.city}
                      onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Estado</label>
                    <select
                      value={addressData.state}
                      onChange={(e) => setAddressData({ ...addressData, state: e.target.value })}
                    >
                      <option value="">Selecione</option>
                      <option value="AC">Acre</option>
                      <option value="AL">Alagoas</option>
                      <option value="AP">Amapá</option>
                      <option value="AM">Amazonas</option>
                      <option value="BA">Bahia</option>
                      <option value="CE">Ceará</option>
                      <option value="DF">Distrito Federal</option>
                      <option value="ES">Espírito Santo</option>
                      <option value="GO">Goiás</option>
                      <option value="MA">Maranhão</option>
                      <option value="MT">Mato Grosso</option>
                      <option value="MS">Mato Grosso do Sul</option>
                      <option value="MG">Minas Gerais</option>
                      <option value="PA">Pará</option>
                      <option value="PB">Paraíba</option>
                      <option value="PR">Paraná</option>
                      <option value="PE">Pernambuco</option>
                      <option value="PI">Piauí</option>
                      <option value="RJ">Rio de Janeiro</option>
                      <option value="RN">Rio Grande do Norte</option>
                      <option value="RS">Rio Grande do Sul</option>
                      <option value="RO">Rondônia</option>
                      <option value="RR">Roraima</option>
                      <option value="SC">Santa Catarina</option>
                      <option value="SP">São Paulo</option>
                      <option value="SE">Sergipe</option>
                      <option value="TO">Tocantins</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? '⏳ Salvando...' : '💾 Salvar Endereço'}
                </button>
              </form>
            )}

            {activeTab === 'password' && (
              <form className="profile-form" onSubmit={handlePasswordSubmit}>
                <h2>Alterar Senha</h2>
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Senha Atual</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Nova Senha</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      required
                      minLength="6"
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirmar Nova Senha</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      required
                      minLength="6"
                    />
                  </div>
                </div>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? '⏳ Alterando...' : '🔒 Alterar Senha'}
                </button>
              </form>
            )}

            {activeTab === 'payment' && (
              <form className="profile-form" onSubmit={handlePaymentMethodSubmit}>
                <h2>Método de Pagamento</h2>
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Tipo de Cartão</label>
                    <select
                      value={paymentMethod.type}
                      onChange={(e) => setPaymentMethod({ ...paymentMethod, type: e.target.value })}
                    >
                      <option value="credit">Cartão de Crédito</option>
                      <option value="debit">Cartão de Débito</option>
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label>Número do Cartão</label>
                    <input
                      type="text"
                      value={paymentMethod.cardNumber}
                      onChange={(e) => setPaymentMethod({ ...paymentMethod, cardNumber: formatCardNumber(e.target.value) })}
                      placeholder="0000 0000 0000 0000"
                      maxLength="19"
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Nome no Cartão</label>
                    <input
                      type="text"
                      value={paymentMethod.cardName}
                      onChange={(e) => setPaymentMethod({ ...paymentMethod, cardName: e.target.value.toUpperCase() })}
                      placeholder="NOME COMPLETO"
                    />
                  </div>
                  <div className="form-group">
                    <label>Validade</label>
                    <input
                      type="text"
                      value={paymentMethod.expiryDate}
                      onChange={(e) => setPaymentMethod({ ...paymentMethod, expiryDate: formatExpiryDate(e.target.value) })}
                      placeholder="MM/AA"
                      maxLength="5"
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input
                      type="text"
                      value={paymentMethod.cvv}
                      onChange={(e) => setPaymentMethod({ ...paymentMethod, cvv: e.target.value.replace(/\D/g, '') })}
                      placeholder="000"
                      maxLength="3"
                    />
                  </div>
                </div>
                <div className="payment-info">
                  <p>ℹ️ Seus dados de pagamento são armazenados de forma segura e criptografada.</p>
                </div>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? '⏳ Salvando...' : '💾 Salvar Método de Pagamento'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <Modal
          title={modalConfig.title}
          message={modalConfig.message}
          onConfirm={modalConfig.onConfirm}
        />
      )}
    </div>
  );
};

export default Profile;
