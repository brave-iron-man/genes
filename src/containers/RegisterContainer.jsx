import React, { Component } from "react";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import Register from "../components/loginRegister/Register";
import RegSuccess from "../components/loginRegister/RegSuccess";
import "../style/loginRegister";

class LoginRegister extends Component {
  constructor(props) {
    super(props);
    this.state = {
      register: false,
      inof: {
        name: "",
        tel: ""
      }
    };
    this.registerFn = this.registerFn.bind(this);
  }

  registerFn(name, tel) {
    this.setState(
      {
        info: {
          name: name,
          tel: tel
        }
      },
      () => {
        this.setState({
          register: true
        });
      }
    );
  }

  render() {
    return (
      <div className="register-container">
        <div className="register-img"></div>
        <HeaderNavBar background="bluelinear" width="80%" menuVisible={false} />
        <div className="register-show">
          <Register data={this.registerFn} props={this.props} />
        </div>
        <div
          className={`register-hsl${this.state.register ? " show" : " hide"}`}
        ></div>
        <div
          className={`res-success-box${
            this.state.register ? " show" : " hide"
          }`}
        >
          {this.state.register ? <RegSuccess props={this.state.info} /> : ""}
        </div>
      </div>
    );
  }
}

export default LoginRegister;
