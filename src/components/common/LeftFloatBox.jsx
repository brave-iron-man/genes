import React, { Component } from "react";
import { Icon } from "antd";
import $ from "jquery";
import { history } from "./../../App";
import { IconFontSymbol, IconFont } from "./../common/IconFontComponent";
import "./../../style/leftFloatBox.less";

export default class LeftFloatBoc extends Component {
  render() {
    const {
      fdTooltipStyle,
      qrcodeStyle,
      telphoneStyle,
      feedbackStyle,
      backTopStyle,
      boxStyle,
      backTop
    } = this.props;
    return (
      <div className="left-float-box-component" style={boxStyle}>
        <div className="lf-box-component-wrap">
          <div className="lf-box-component-qrcode" style={qrcodeStyle}>
            <IconFont icon="icon-saoma" style={{ fontSize: 30 }} />
          </div>
          <div className="lf-box-component-tel" style={telphoneStyle}>
            <IconFont icon="icon-lianxi" style={{ fontSize: 30 }} />
          </div>
          <div
            style={feedbackStyle}
            className="lf-box-component-feedback"
            onClick={() => {
              history.push("/backend/mailWrap/feedbackList");
            }}
          >
            <IconFont icon="icon-fankui" style={{ fontSize: 30 }} />
          </div>
          <div
            style={backTopStyle}
            className={`lf-box-component-top ${
              backTop ? "" : " lf-box-component-opactiy"
            }`}
            onClick={() => {
              $("html, body").animate(
                {
                  scrollTop: 0
                },
                500
              );
            }}
          >
            <IconFont icon="icon-fanhui" style={{ fontSize: 30 }} />
          </div>
          <div className="lf-box-component-qrcodehover">
            {/* <Icon
              type="caret-right"
              className="lfb-component-qrcodehover-row"
            /> */}
            <IconFontSymbol
              icon="icon-dianhuakuang"
              style={{ position: "absolute", right: -1, top: 16, fontSize: 16 }}
            />
            <div className="lfb-component-qrcodehover-wrap">
              <span className="lfbc-qrcodehover-wrap-txt">扫码关注公众号</span>
              <div className="lfbc-qrcodehover-wrap-border">
                <IconFontSymbol
                  icon="icon-erweimakuang"
                  style={{ fontSize: 92 }}
                />
                <img
                  src={require("./../../image/tencent.jpg")}
                  className="lfbc-qrcodehover-wrap-img"
                />
              </div>
            </div>
          </div>
          <div className="lf-box-component-telhover">
            {/* <Icon type="caret-right" className="lfb-component-telhover-row" /> */}
            <IconFontSymbol
              icon="icon-dianhuakuang"
              style={{ position: "absolute", right: -1, top: 16, fontSize: 16 }}
            />
            <div className="lfb-component-telhover-wrap">
              <div className="lfbc-telhover-wrap-tel">
                <IconFontSymbol
                  icon="icon-phone"
                  style={{ fontSize: 14, marginRight: 5 }}
                />
                咨询热线
              </div>
              <span className="lfb-telhover-wrap-subtel">4009-202-898</span>
              <div className="lfb-telhover-wrap-email">
                <IconFontSymbol
                  icon="icon-mailbox"
                  style={{ fontSize: 14, marginRight: 5 }}
                />
                联系邮箱
              </div>
              <span className="lfb-telhover-wrap-subemail">
                gc_support@personalbio.cn
              </span>
            </div>
          </div>
          <div
            className="lf-box-component-feedbackhover"
            style={fdTooltipStyle}
          >
            <IconFontSymbol icon="icon-fankui1" style={{ fontSize: 90 }} />
          </div>
        </div>
      </div>
    );
  }
}
