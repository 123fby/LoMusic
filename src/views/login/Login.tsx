import { NavLink } from 'react-router';
import './Login.css'

function Login() {
    return(
        <>
        <div className='login'>
            <div className='login__container'>
                <h1>LoMusic</h1>
                <form>
                    <h5>Email</h5>
                    <input type='text' className='input-login'/>
                    <h5>Password</h5>
                    <input type='password' className='input-login' />
                    <NavLink to="/app" >Sign In</NavLink>
                    <div>
                        <span>Forgot Password?</span>
                        <span>New User? Register</span>
                    </div>
                </form>
            </div>
        </div>
        </>
    );
}
export default Login;