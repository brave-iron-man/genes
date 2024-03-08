import React, { Component } from "react";
import { Carousel } from "antd";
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
  }

  registerFn = (name, tel) => {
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
  };

  render() {
    const { register, info } = this.state;
    return (
      <div className="register-container">
        {/* <div className="register-img"></div> */}
        <HeaderNavBar
          background="transparent"
          menuVisible={false}
          width="80%"
        />
        <div className="register-show">
          <div className="register-bg"></div>
          <div className="register-style">
            <Register data={this.registerFn} props={this.props} />
          </div>
        </div>
        <div className={`register-hsl${register ? " show" : " hide"}`}></div>
        <div className={`res-success-box${register ? " show" : " hide"}`}>
          {register ? <RegSuccess props={info} /> : ""}
        </div>
      </div>
    );
  }
}

export default LoginRegister;
