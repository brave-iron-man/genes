import React, { Component } from "react";
import { Input, message } from "antd";
import { handleFetchGet, handleFetchPut } from "../../../request/request";
import Agreement from "./Agreement";
import { debounce } from "../../../utils/tableMethods";
import { history } from "../../../App";
import "../../../style/yunbei.less";
const yunbeiImg = require("../../../image/not_signed.png");
const alipay_icon = require("../../../image/alipay_icon.png");
const yunbei_code = require("../../../image/yunbei_code.png");

class RechargeCenter extends Component {
  constructor(props) {
    super(props);
    this.state = {
      clickData: [
        { count: "100", price: "9.50", select: true },
        { count: "200", price: "19.00", select: false },
        { count: "300", price: "28.50", select: false },
        { count: 0, price: 0.0, select: false, type: "input" }
      ],
      pay_price: "9.50",
      username: "",
      user_yunbei: 0,
      count: 100,
      qrcode: "",
      visible: false,
      image_state: false
    };
    this.webSocket = null;
  }

  componentDidMount() {
    let url = `wss://${
      window.location.origin.split("//")[1]
    }/ws/payment_register`;
    this.webSocket = new WebSocket(url);
    handleFetchGet("user/userindex/").then(res => {
      if (res.data.code == 2000) {
        this.setState({
          username: res.data.username,
          user_yunbei: res.data.user_yunbei
        });
      }
    });
    this.getQRCode(this.state.count);
    this.webSocket.onmessage = evt => {
      if (evt.data === "TRADE_SUCCESS") {
        message.success("支付成功");
        history.push({
          pathname: "/backend/yunbei/yunbeiDetail"
        });
      } else {
        message.error("支付失败");
      }
    };
    this.webSocket.οnerrοr = () => {
      this.webSocket = new WebSocket(url);
      this.webSocket.send(this.state.out_trade_no);
    };
  }

  componentWillUnmount() {
    this.webSocket.close();
  }

  getQRCode = debounce(count => {
    this.setState({
      image_state: true
    });
    handleFetchPut("membership/recharge/", {
      amount: count,
      product: "云贝",
      platform: "alipay"
    }).then(res => {
      if (res.data.code == 2000) {
        this.setState(
          {
            qrcode: res.data.qrcode,
            out_trade_no: res.data.out_trade_no,
            image_state: false
          },
          () => {
            this.webSocket.send(this.state.out_trade_no);
          }
        );
      }
    });
  });

  onChange = (count, num) => {
    const clickData = this.state.clickData;
    clickData.forEach((item, index) => {
      item.select = num == index ? true : false;
    });
    this.setState(
      {
        clickData: clickData,
        pay_price: (count * 0.1 * 0.95).toFixed(2),
        count: count
      },
      () => {
        this.getQRCode(count);
      }
    );
  };

  inputChange = e => {
    let value = e.target.value;
    const clickData = this.state.clickData;
    clickData[3].price = (value * 0.1 * 0.95).toFixed(2);
    clickData[3].count = value;
    this.setState(
      {
        count: value,
        pay_price: (value * 0.1 * 0.95).toFixed(2),
        clickData: clickData
      },
      () => {
        this.getQRCode(value);
      }
    );
  };

  agreementClick = value => {
    this.setState({
      visible: value
    });
  };

  render() {
    const {
      clickData,
      pay_price,
      username,
      user_yunbei,
      qrcode,
      visible,
      image_state
    } = this.state;
    return (
      <div className="yunbei-container">
        <Agreement visible={visible} handleCancel={this.agreementClick} />
        <div className="top-title">
          <span>云贝中心</span>
          <span>/充值中心</span>
        </div>
        <div className="list-container">
          <div className="recharge-list-detail">
            <span>充值账户</span>
            <span>{username}</span>
          </div>
          <div className="recharge-list-detail">
            <span>云贝余额</span>
            <span>{user_yunbei}</span>
          </div>
          <div className="recharge-list-detail new-recharge-container">
            <span>充值金额</span>
            <div className="recharge-right-container">
              {clickData.map((item, index) => {
                return (
                  <div
                    className="right-detail"
                    style={item.select ? { borderColor: "#FF8737" } : {}}
                    key={index}
                    onClick={() => this.onChange(item.count, index)}
                  >
                    <div
                      style={
                        item.type == "input"
                          ? {
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center"
                            }
                          : {}
                      }
                    >
                      <img src={yunbeiImg} style={item.type && { top: 1 }} />
                      {item.type == "input" ? (
                        <Input
                          placeholder="请输入云贝数"
                          style={{
                            width: "55%",
                            height: "20px",
                            border: "none",
                            padding: "4px 0px"
                          }}
                          onChange={this.inputChange}
                        />
                      ) : (
                        <span>{item.count}</span>
                      )}
                    </div>
                    <div>优惠价：￥{item.price}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="recharge-list-detail-other">
            <span className="new-title">充值方式</span>
            <div className="pay-code">
              <img
                src={image_state ? yunbei_code : qrcode}
                className="img-code"
              />
              <div>
                <span>￥{pay_price}</span>
                <span>
                  <img src={alipay_icon} className="pay-type" />
                  请用支付宝扫码支付
                </span>
              </div>
            </div>
            <div className="pay-tips">
              <span>扫码支付即表示您已阅读并同意</span>
              <a onClick={() => this.agreementClick(true)}>
                《派森诺基因云贝充值协议》
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default RechargeCenter;
