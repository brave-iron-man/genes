import React, { Component } from "react";
import "../../../style/yunbei.less";
const yunbeiImg = require("../../../image/not_signed.png");

class RechargeCenter extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <div className="yunbei-container">
        <div className="top-title">
          <span>云贝中心</span>
          <span>/充值中心</span>
        </div>
        <div className="list-container">
          <div className="recharge-list-detail">
            <span>充值账户</span>
            <span>abc</span>
          </div>
          <div className="recharge-list-detail">
            <span>云贝余额</span>
            <span>888888</span>
          </div>
          <div className="recharge-list-detail new-recharge-container">
            <span>充值金额</span>
            <div className="recharge-right-container">
              <div className="right-detail" style={{ borderColor: "#FF8737" }}>
                <div>
                  <img src={yunbeiImg} />
                  <span>100</span>
                </div>
                <div>优惠价：￥9.5</div>
              </div>
              <div className="right-detail">
                <div>
                  <img src={yunbeiImg} />
                  <span>100</span>
                </div>
                <div>优惠价：￥9.5</div>
              </div>
              <div className="right-detail">
                <div>
                  <img src={yunbeiImg} />
                  <span>100</span>
                </div>
                <div>优惠价：￥9.5</div>
              </div>
              <div className="right-detail">
                <div>
                  <img src={yunbeiImg} />
                  <span>100</span>
                </div>
                <div>优惠价：￥9.5</div>
              </div>
            </div>
          </div>

          <div className="recharge-list-detail">
            <span className="new-title">充值方式</span>
            <div className="pay-code">
              <img src={yunbeiImg} className="img-code" />
              <div>
                <span>￥9.5</span>
                <span>
                  <img src={yunbeiImg} className="pay-type" />
                  请用支付宝扫码支付
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default RechargeCenter;
