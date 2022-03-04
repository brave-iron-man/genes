import React, { Component } from "react";

import { Table, Input, message } from "antd";
import QRCode from "qrcode.react";
import { CopyToClipboard } from "react-copy-to-clipboard";

import { history } from "../App";
import HomeNav from "../components/home/HomeNav";

import {
  IconFont,
  IconFontSymbol
} from "../components/common/IconFontComponent";
import { InviteBorderComponent } from "./../components/common/plotCommon/PlotComponent";

import api from "./../fetch/fetch";
import { handleFetchGet } from "./../request/request";

import "../style/backendContainer";
import "../style/inviteFriends";

const iconShareStyle = { fontSize: 26 };
const iconFontStyle = { fontSize: 100 };
const inviteBoxStyle = { marginTop: 30 };
const hideStyle = { display: "none" };
const hoorImg = {
  0: require("./../image/gold.png"),
  1: require("./../image/silver.png"),
  2: require("./../image/bronze.png")
};

const awardColumn = [
  {
    key: "range",
    align: "center",
    title: "邀请区间",
    dataIndex: "range"
  },
  {
    key: "explain",
    align: "center",
    title: "奖励说明",
    dataIndex: "explain"
  }
];
const awardDataSource = [
  {
    key: 1,
    range: "成功邀请1-5人",
    explain: "该区间每邀请一人奖励10个云贝"
  },
  {
    key: 2,
    range: "成功邀请6-10人",
    explain: "该区间每邀请一人奖励15个云贝"
  },
  {
    key: 3,
    range: "成功邀请11-15人",
    explain: "该区间每邀请一人奖励20个云贝"
  },
  {
    key: 4,
    range: "成功邀请16-20人",
    explain: "该区间每邀请一人奖励25个云贝"
  },
  {
    key: 5,
    range: "成功邀请n~n+4人",
    explain: "该区间每邀请一人奖励m个云贝"
  },
  {
    key: 6,
    range: "成功邀请90~100人",
    explain: "该区间每邀请一人奖励105个云贝"
  }
];

const successColumn = [
  {
    key: "username",
    align: "center",
    title: "用户名称",
    dataIndex: "username"
  },
  {
    key: "date",
    align: "center",
    title: "邀请日期",
    dataIndex: "date"
  },
  {
    key: "reward_yb",
    align: "center",
    title: "获得云贝",
    dataIndex: "reward_yb"
  }
];

const honorColumn = [
  {
    key: "username",
    align: "center",
    title: "用户名称",
    dataIndex: "username"
  },
  {
    key: "count",
    align: "center",
    title: "邀请人数",
    dataIndex: "count"
  },
  {
    key: "sum",
    align: "center",
    title: "获得云贝",
    dataIndex: "sum"
  }
];

export default class InviteFriends extends Component {
  state = {
    invite_count: 0,
    reward_sum: 0,
    successDataSource: [
      // {
      //   key: 1,
      //   name: "aa",
      //   date: "2022-01-27",
      //   coin: 10
      // },
      // {
      //   key: 2,
      //   name: "bb",
      //   date: "2022-01-27",
      //   coin: 10
      // },
      // {
      //   key: 3,
      //   name: "cc",
      //   date: "2022-01-27",
      //   coin: 10
      // }
    ],

    honorDataSource: [
      // {
      //   key: 1,
      //   name: (
      //     <span>
      //       <img src={gold} alt="gold.png" className="ifcc-honor-medal" />
      //       <span>aa</span>
      //     </span>
      //   ),
      //   num: 50,
      //   coin: 1000
      // },
      // {
      //   key: 2,
      //   name: (
      //     <span>
      //       <img src={silver} alt="silver.png" className="ifcc-honor-medal" />
      //       <span>bb</span>
      //     </span>
      //   ),
      //   num: 40,
      //   coin: 800
      // },
      // {
      //   key: 3,
      // name: (
      //   <span>
      //     <img src={bronze} alt="bronze.png" className="ifcc-honor-medal" />
      //     <span>cc</span>
      //   </span>
      // ),
      //   num: 25,
      //   coin: 500
      // },
      // {
      //   key: 4,
      //   name: (
      //     <span>
      //       <span className="ifcc-honor-index">4.</span>
      //       <span>dd</span>
      //     </span>
      //   ),
      //   num: 13,
      //   coin: 185
      // }
    ]
  };

  userInfo = JSON.parse(localStorage.getItem("user_info"));
  inviteUrl = `https://wx.genescloud.cn/inviteShare/${
    this.userInfo ? this.userInfo.user_info : ""
  }`;

  componentDidMount() {
    this.achievement();
    this.honor();
  }

  // 邀请榜
  achievement = () => {
    handleFetchGet(api.achievement)
      .then(res => {
        let obj = {
          reward_sum: 0,
          invite_count: 0,
          successDataSource: []
        };
        if (res.data.code === 2000) {
          obj.reward_sum = res.data.reward_sum;
          obj.invite_count = res.data.invite_count;
          res.data.achievements.forEach(item => {
            obj.successDataSource.push({
              ...item,
              key: item.username
            });
          });
        }
        this.setState(obj);
      })
      .catch(err => {});
  };

  // 成就榜
  honor = () => {
    handleFetchGet(api.honor)
      .then(res => {
        let honorDataSource = [];
        if (res.data.code === 2000) {
          res.data.honor_list.forEach((item, index) => {
            honorDataSource.push({
              ...item,
              key: item.username,
              username: (
                <span className="ifcc-honor-parent">
                  {index <= 2 ? (
                    <img
                      src={hoorImg[index]}
                      alt="bronze.png"
                      className="ifcc-honor-medal"
                    />
                  ) : (
                    <span className="ifcc-honor-index">{index + 1}.</span>
                  )}
                  <span className="ifcc-honorname">{item.username}</span>
                </span>
              )
            });
          });
        }
        this.setState({
          honorDataSource
        });
      })
      .catch(err => {});
  };

  // 去云贝明细
  goCloud = path => {
    history.push(path);
  };

  render() {
    const { successDataSource, honorDataSource } = this.state;
    return (
      <div className="invite-friend-container">
        {/* header nav 头部导航栏 */}
        <div className="if-container-nav">
          <HomeNav
            class="class-home"
            isClassroom={true}
            isColor={true}
            isLoginClass={true}
          />
        </div>

        {/* content 内容 */}
        <div className="if-container-content">
          <div className="ifc-content-header">
            <img
              alt="invite.png"
              className="ifcc-header-img"
              src={require("./../image/invite.png")}
            />
            {/* <div className="ifcc-header-title">
              <IconFontSymbol
                style={iconFontStyle}
                icon="icon-left_quadrilateral"
              />
              <span className="ifcch-title-txt">多邀请多赠送</span>
              <IconFontSymbol
                style={iconFontStyle}
                icon="icon-right_quadrilateral"
              />
            </div> */}
          </div>

          <InviteBorderComponent title="激励规则">
            <div className="ifc-content-award">
              <Table
                pagination={false}
                columns={awardColumn}
                dataSource={awardDataSource}
                className="ifcc-award-table"
              />
              <div className="ifcc-award-tooltip">
                依此类推，多邀多得，越邀请越刺激！
              </div>
            </div>
          </InviteBorderComponent>
          <InviteBorderComponent
            title="邀请步骤"
            inviteBoxStyle={inviteBoxStyle}
          >
            <div className="ifc-content-step">
              <div className="ifcc-step-header">
                <div className="ifccs-header-link">
                  <IconFontSymbol icon="icon-link" style={iconShareStyle} />
                </div>
                <div className="ifccs-header-dashed"></div>
                <div className="ifccs-header-share">
                  <IconFontSymbol icon="icon-share1" style={iconShareStyle} />
                </div>
                <div className="ifccs-header-dashed"></div>
                <div className="ifccs-header-friend">
                  <IconFontSymbol icon="icon-friend" style={iconShareStyle} />
                </div>
              </div>
              <div className="ifcc-step-title">
                <div className="ifccs-title-txt">1.复制链接或者扫码</div>
                <div className="ifccs-title-txt">2.分享给好友或朋友圈</div>
                <div className="ifccs-title-txt">3. 好友注册登入</div>
              </div>
              <div
                className={`ifcc-step-login ${
                  localStorage.getItem("token") ? " hide" : " "
                }`}
              >
                <div
                  className="ifccs-login-txt"
                  onClick={() => this.goCloud("/login")}
                >
                  登录获取专属链接
                </div>
              </div>
              <div
                className={`ifcc-step-way ${
                  localStorage.getItem("token") ? " " : " hide"
                }`}
              >
                <div className="ifccs-way-code">
                  <QRCode
                    size={140} //二维码的宽高尺寸
                    fgColor="#000000" //二维码的颜色
                    value={this.inviteUrl} //value参数为生成二维码的链接
                  />
                </div>
                <div className="ifccs-way-link">
                  <Input
                    disabled
                    value={this.inviteUrl}
                    className="ifccsw-link-input"
                    suffix={
                      <CopyToClipboard
                        text={this.inviteUrl}
                        onCopy={() => message.success("复制成功！")}
                      >
                        <div className="ifcssw-link-btn">复制链接</div>
                      </CopyToClipboard>
                    }
                  />
                  {/* <div className="ifccsw-link-url">
                    https://www.genescloud.cn
                  </div>
                  <div className="ifccsw-link-btn">复制链接</div> */}
                </div>
              </div>
            </div>
          </InviteBorderComponent>
          <InviteBorderComponent
            title="我的邀请成就"
            inviteBoxStyle={
              localStorage.getItem("token") ? inviteBoxStyle : hideStyle
            }
          >
            <div className="ifc-content-success">
              {/* <div className="ifcc-success-title">
                【成功邀请10个人，获得125个云贝】
              </div> */}
              <Table
                pagination={false}
                columns={successColumn}
                dataSource={successDataSource}
                className="ifcc-success-table"
              />
              <div className="ifcc-success-remark">
                <span className="ifccs-remark-star">*</span>
                <span className="ifccs-remark-txt">
                  当前表格只展示最新的10条记录，查看更多邀请信息，请前往
                  <span
                    className="ifccsr-txt-clouddetail"
                    onClick={() => this.goCloud("/backend/yunbei/yunbeiDetail")}
                  >
                    云贝明细
                  </span>
                  页面查看。
                </span>
              </div>
            </div>
          </InviteBorderComponent>
          <InviteBorderComponent
            title="邀请荣誉榜"
            inviteBoxStyle={inviteBoxStyle}
          >
            <Table
              pagination={false}
              columns={honorColumn}
              dataSource={honorDataSource}
              className="ifc-content-honor"
            />
          </InviteBorderComponent>
          <InviteBorderComponent
            title="活动规则"
            inviteBoxStyle={{ ...inviteBoxStyle, marginBottom: 67 }}
          >
            <div className="ifc-content-activity">
              <p>
                1.邀请的好友必须是新用户（即从未注册登录过基因云），只有通过您的专属邀请链接，注册成功后才被视为有效邀请。被邀请用户也可获得相应的云贝奖励。
              </p>
              <p>
                2.在参加活动的过程中，如果出现作弊行为，基因云将取消您本次奖励。
              </p>
              {/* <p>3.此次活动解释权最终归派森诺基因云所有。</p> */}
            </div>
          </InviteBorderComponent>
        </div>
      </div>
    );
  }
}
