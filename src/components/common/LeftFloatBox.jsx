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
      subQrcodeStyle,
      subtelphoneStyle,
      subFeedbackStyle,
      backTopStyle,
      boxStyle,
      qrcode,
      telphone,
      feedback,
      backTop,
      backTopScroll
    } = this.props;
    return (
      <div className="left-float-box-component" style={boxStyle}>
        <div className="lf-box-component-wrap">
          <div
            className={`lfb-component-qrcode--outer ${qrcode ? " hide" : ""}`}
          >
            <div className="lfb-component-qrcode" style={qrcodeStyle}>
              <IconFont icon="icon-saoma" style={{ fontSize: 30 }} />
            </div>
            <div className="lfb-component-qrcodehover">
              <IconFontSymbol
                icon="icon-dianhuakuang"
                style={{
                  position: "absolute",
                  right: -1,
                  top: 16,
                  fontSize: 16,
                  ...subQrcodeStyle
                }}
              />
              <div className="lfbc-qrcodehover-wrap">
                <span className="lfbcq-wrap-txt">扫码关注公众号</span>
                <div className="lfbcq-wrap-border">
                  <IconFontSymbol
                    icon="icon-erweimakuang"
                    style={{ fontSize: 92 }}
                  />
                  <img
                    src={require("./../../image/tencent.jpg")}
                    className="lfbcq-wrap-img"
                  />
                </div>
              </div>
            </div>
          </div>
          <div
            className={`lfb-component-tel--outer ${telphone ? " hide" : ""}`}
          >
            <div className="lfb-component-tel" style={telphoneStyle}>
              <IconFont icon="icon-lianxi" style={{ fontSize: 30 }} />
            </div>
            <div className="lfb-component-telhover">
              <IconFontSymbol
                icon="icon-dianhuakuang"
                style={{
                  position: "absolute",
                  right: -1,
                  top: 16,
                  fontSize: 16
                }}
              />
              <div className="lfbc-telhover-wrap">
                <div className="lfbct-wrap-tel">
                  <IconFontSymbol
                    icon="icon-phone"
                    style={{
                      fontSize: 14,
                      marginRight: 5,
                      ...subtelphoneStyle
                    }}
                  />
                  咨询热线
                </div>
                <span className="lfbt-wrap-subtel">4009-202-898</span>
                <div className="lfbt-wrap-email">
                  <IconFontSymbol
                    icon="icon-mailbox"
                    style={{ fontSize: 14, marginRight: 5 }}
                  />
                  联系邮箱
                </div>
                <span className="lfbt-wrap-subemail">
                  gc_support@personalbio.cn
                </span>
              </div>
            </div>
          </div>
          <div
            className={`lfb-component-feedback--outer ${
              feedback ? " hide" : ""
            }`}
          >
            <div
              style={feedbackStyle}
              className="lfb-component-feedback"
              onClick={() => {
                history.push("/backend/mailWrap/feedbackList");
              }}
            >
              <IconFont
                icon="icon-fankui"
                style={{ fontSize: 30, ...subFeedbackStyle }}
              />
            </div>
            <div className="lfb-component-feedbackhover" style={fdTooltipStyle}>
              <IconFontSymbol icon="icon-fankui1" style={{ fontSize: 90 }} />
            </div>
          </div>
          <div
            style={backTopStyle}
            className={`lfb-component-top ${
              backTopScroll ? "" : " lfb-component-opactiy"
            } ${backTop ? " hide" : ""}`}
            onClick={() => {
              if (!backTopScroll) return;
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
        </div>
      </div>
    );
  }
}
