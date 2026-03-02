const SUPABASE_URL = 'https://zydubejfgqxkhlnhlabw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Ksg8JeQ0a8nXizdwPiPnnA_RRJ80GKz';
// 라이브러리 객체(supabase)와 인스턴스 변수 명칭이 충돌하지 않도록 수정합니다.
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const app = document.getElementById('app');

// State management
let currentUser = JSON.parse(localStorage.getItem('user')) || null;

// Initial render
render();

function render() {
    if (!currentUser) {
        showLogin();
    } else {
        showProfile();
    }
}

function showLogin() {
    app.innerHTML = `
        <h1>로그인</h1>
        <div class="form-group">
            <label>아이디</label>
            <input type="text" id="loginId" placeholder="아이디를 입력하세요">
        </div>
        <div class="form-group">
            <label>비밀번호</label>
            <input type="password" id="password" placeholder="비밀번호를 입력하세요">
        </div>
        <button onclick="login()">로그인</button>
        <button class="btn-secondary" onclick="showSignup()">회원가입 하러가기</button>
    `;
}

function showSignup() {
    app.innerHTML = `
        <h1>회원가입</h1>
        <div class="form-group">
            <label>아이디</label>
            <input type="text" id="regId" placeholder="아이디">
        </div>
        <div class="form-group">
            <label>비밀번호</label>
            <input type="password" id="regPw" placeholder="비밀번호">
        </div>
        <div class="form-group">
            <label>이메일</label>
            <input type="email" id="regEmail" placeholder="example@email.com">
        </div>
        <div class="form-group">
            <label>연락처</label>
            <input type="text" id="regPhone" placeholder="010-0000-0000">
        </div>
        <button onclick="signup()">가입하기</button>
        <button class="btn-secondary" onclick="showLogin()">로그인으로 돌아가기</button>
    `;
}

async function showProfile() {
    app.innerHTML = '<h1>프로필 로딩 중...</h1>';

    // Fetch car info
    const { data: car, error } = await _supabase
        .from('cars')
        .select('*')
        .eq('user_id', currentUser.id)
        .single();

    let carHtml = '';
    if (car) {
        carHtml = `
            <div class="info-card">
                <div class="info-item">
                    <span class="info-label">차량번호</span>
                    <span class="info-value">${car.car_number}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">색상</span>
                    <span class="info-value">${car.color}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">제작년도</span>
                    <span class="info-value">${car.manufacture_year}</span>
                </div>
            </div>
            <button onclick="showCarEdit('${car.car_number}', '${car.color}', '${car.manufacture_year}')">차량 정보 수정</button>
        `;
    } else {
        carHtml = `
            <div class="status-msg status-empty">
                등록된 차량 정보가 없습니다. 이용을 위해 등록이 필요합니다.
            </div>
            <button onclick="showCarEdit()">차량 정보 등록하기</button>
        `;
    }

    app.innerHTML = `
        <h1>사용자 프로필</h1>
        <div class="info-card">
            <div class="info-item">
                <span class="info-label">아이디</span>
                <span class="info-value">${currentUser.login_id}</span>
            </div>
            <div class="info-item">
                <span class="info-label">이메일</span>
                <span class="info-value">${currentUser.email || '미등록'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">연락처</span>
                <span class="info-value">${currentUser.phone_number || '미등록'}</span>
            </div>
        </div>

        <h2>차량 정보</h2>
        ${carHtml}

        <button class="btn-secondary" onclick="logout()">로그아웃</button>
    `;
}

function showCarEdit(num = '', color = '', year = '') {
    app.innerHTML = `
        <h1>차량 정보 ${num ? '수정' : '등록'}</h1>
        <div class="form-group">
            <label>차량번호</label>
            <input type="text" id="carNum" value="${num}" placeholder="예: 12가 1234">
        </div>
        <div class="form-group">
            <label>색상</label>
            <input type="text" id="carColor" value="${color}" placeholder="예: 실버, 블랙">
        </div>
        <div class="form-group">
            <label>제작년도</label>
            <input type="number" id="carYear" value="${year}" placeholder="예: 2024">
        </div>
        <button onclick="saveCar()">저장하기</button>
        <button class="btn-secondary" onclick="showProfile()">취소</button>
    `;
}

// Actions
async function signup() {
    const login_id = document.getElementById('regId').value;
    const password = document.getElementById('regPw').value;
    const email = document.getElementById('regEmail').value;
    const phone_number = document.getElementById('regPhone').value;

    const { data, error } = await _supabase
        .from('members')
        .insert([{ login_id, password, email, phone_number }])
        .select()
        .single();

    if (error) {
        alert('회원가입 실패: ' + error.message);
    } else {
        alert('회원가입 성공! 로그인해 주세요.');
        showLogin();
    }
}

async function login() {
    const login_id = document.getElementById('loginId').value;
    const password = document.getElementById('password').value;

    const { data, error } = await _supabase
        .from('members')
        .select('*')
        .eq('login_id', login_id)
        .eq('password', password)
        .single();

    if (error || !data) {
        alert('로그인 실패: 아이디 또는 비밀번호를 확인하세요.');
    } else {
        currentUser = data;
        localStorage.setItem('user', JSON.stringify(data));
        showProfile();
    }
}

async function saveCar() {
    const car_number = document.getElementById('carNum').value;
    const color = document.getElementById('carColor').value;
    const manufacture_year = document.getElementById('carYear').value;

    const { data, error } = await _supabase
        .from('cars')
        .upsert({
            user_id: currentUser.id,
            car_number,
            color,
            manufacture_year
        })
        .select();

    if (error) {
        alert('저장 실패: ' + error.message);
    } else {
        alert('차량 정보가 저장되었습니다.');
        showProfile();
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    showLogin();
}
