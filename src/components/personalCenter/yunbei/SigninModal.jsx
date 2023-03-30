import React, { Component } from "react";
import { Modal, message } from "antd";
import { IconFontSymbol, IconFont } from "../../common/IconFontComponent";
import { handleFetchGet } from "../../../request/request";
import { history } from "../../../App";
import "../../../style/yunbei.less";
const yunbeiImg = require("../../../image/not_signed.png");
const yunbeiImg1 = require("../../../image/sign_in.png");

const icon_data = [
  {
    task_name: "绑定邮箱",
    color: "#53A9FF",
    backgroundColor: "#EFF7FF",
    type: "icon"
  },
  {
    task_name: "绑定微信",
    color: "#07C160",
    backgroundColor: "#E8F8F0",
    type: "icon"
  },
  {
    task_name: "邀请好友，多邀多得",
    color: "#FF8600",
    backgroundColor: "#FFF5EF",
    type: "icon"
  },
  {
    task_name: "调查问卷",
    color: "#FF4B68",
    backgroundColor: "#FEF1F3",
    type: "icon-other"
  },
  {
    task_name: "上传头像",
    color: "#53A9FF",
    backgroundColor: "#EFF4FF",
    type: "icon-other"
  }
];

class SigninModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      taskChange: false,
      next_page: 1,
      yunbei_data: [
        { day: "一", count: "+5", type: "" },
        { day: "二", count: "+5", type: "" },
        { day: "三", count: "+10", type: "red" },
        { day: "四", count: "+5", type: "" },
        { day: "五", count: "+15", type: "red" },
        { day: "六", count: "+5", type: "" },
        { day: "七", count: "+25", type: "red" }
      ],
      sign_data: {
        continue_days: 1,
        bonus: 5,
        signed_today: false,
        total: 0
      },
      tasks: [
        {
          task_name: "绑定邮箱",
          reward_yb: 30,
          finished: false
        },
        {
          task_name: "绑定微信",
          reward_yb: 30,
          finished: false
        },
        {
          task_name: "邀请好友，多邀多得",
          reward_yb: 20,
          finished: false
        }
      ]
    };
  }

  // TODO 后期重构项目的时候加个判断-token有效期内只能调用一次签到接口（目前本地用户信息管理比较乱）
  shouldComponentUpdate(nextProps, nextState) {
    let visible = nextProps.visible;
    if (visible !== this.props.visible) {
      // 打开与关于弹框
      if (visible) {
        this.signin();
      }
      return true;
    } else if (visible && nextState.taskChange !== this.state.taskChange) {
      return true;
    }
    return false;
  }

  // 签到
  signin = () => {
    const yunbei_data = this.state.yunbei_data;
    handleFetchGet("membership/signin/")
      .then(res => {
        if (res.data.message) {
          message.error(res.data.message);
        } else {
          const sign_data = res.data;
          const continue_days =
            sign_data.continue_days % 7 != 0 ? sign_data.continue_days % 7 : 7;
          if (sign_data.signed_today == false) {
            message.success("签到成功");
          }
          yunbei_data.forEach((item, index) => {
            if (index <= continue_days - 1) {
              item.type = "old";
            } else {
              if (
                item.count == "+15" ||
                item.count == "+25" ||
                item.count == "+10"
              ) {
                item.type = "red";
              }
            }
          });

          this.setState({
            yunbei_data: yunbei_data,
            sign_data: sign_data
          });
          this.getTasks(1, !this.state.taskChange);
          if (!res.data.signed_today) {
            this.props.callback(res.data.total);
          }
        }
      })
      .catch(err => {
        message.error(err);
      });
  };

  getTasks = (page, taskChange = false) => {
    handleFetchGet(`membership/quests/${page}`).then(res => {
      const tasks = res.data.tasks,
        next_page = res.data.next_page;
      tasks.forEach(item => {
        icon_data.forEach(data => {
          if (data.task_name == item.task_name) {
            item.color = data.color;
            item.backgroundColor = data.backgroundColor;
            item.type = data.type;
          }
        });
      });
      this.setState({
        taskChange,
        tasks: tasks,
        next_page: next_page
      });
    });
  };

  getTask = () => {
    let { next_page, taskChange } = this.state;
    this.getTasks(next_page, !taskChange);
  };

  toTask = (value, finished) => {
    if (finished) {
      return false;
    } else {
      this.props.handleCancel();
    }

    if (value !== "icon-invite") {
      if (value == "icon-questionnaire") {
        window.open(window.location.origin + "/questionnaire");
      } else {
        if (value == "icon-upload_image") {
          history.push({
            pathname: "/backend/personWrap/basicInfo"
          });
        } else {
          history.push({
            pathname: "/backend/personWrap/securitySetWrap"
          });
        }
      }
    } else {
      history.push({
        pathname: "/invite"
      });
    }
  };

  render() {
    const modalTitle = (
      <div className="top-title">
        <span>
          <IconFontSymbol
            icon="icon-left_decoration"
            style={{ fontSize: 25 }}
          />
        </span>
        <span>签到得云贝</span>
        <span>
          <IconFontSymbol
            icon="icon-right_decoration"
            style={{ fontSize: 25 }}
          />
        </span>
      </div>
    );
    const { yunbei_data, sign_data, tasks } = this.state;
    const { visible, handleOk, handleCancel } = this.props;
    return (
      <Modal
        title={modalTitle}
        visible={visible}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={null}
        width={760}
        wrapClassName="yunbei-modal-container"
      >
        <div className="modal-content-container">
          <div className="top-container">
            <div className="tips">
              <div>
                {sign_data.signed_today
                  ? "今日已签到，请明天再来！"
                  : `签到成功！恭喜获得${sign_data.bonus}个云贝`}
              </div>
              <div>
                <span>我的云贝</span>
                <span>{sign_data.total}</span>
              </div>
            </div>
            <div className="image-container">
              {yunbei_data.map((item, index) => {
                return (
                  <div className="all-image" key={index}>
                    <div
                      className={
                        item.type == "old"
                          ? "old"
                          : item.type == "red"
                          ? "red"
                          : ""
                      }
                    >
                      {item.count}
                    </div>
                    <div>
                      <img src={item.type == "old" ? yunbeiImg1 : yunbeiImg} />
                      {index !== 6 && <span className="arrow_right"></span>}
                      {index !== 6 && (
                        <span className="arrow_right right"></span>
                      )}
                    </div>
                    <div className={item.type == "old" ? "old" : ""}>
                      第{item.day}天
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="middle-title top-title">
            <span>
              <IconFontSymbol
                icon="icon-left_decoration"
                style={{ fontSize: 25 }}
              />
            </span>
            <span>做任务赚云贝</span>
            <span>
              <IconFontSymbol
                icon="icon-right_decoration"
                style={{ fontSize: 25 }}
              />
            </span>
            <span onClick={this.getTask} className="huanyihuan-icon">
              <IconFontSymbol
                icon="icon-exchange"
                style={{ fontSize: 20 }}
                iconClass="icon-font-symbol"
              />
              <span
                style={{
                  fontWeight: "normal",
                  fontSize: "15px",
                  marginLeft: "5px"
                }}
              >
                换一换
              </span>
            </span>
          </div>
          <div className="bottom-container">
            {tasks.map((item, index) => {
              return (
                <div
                  className="all-task"
                  key={index}
                  style={
                    item.finished
                      ? { backgroundColor: "#eeeeee" }
                      : { backgroundColor: item.backgroundColor }
                  }
                >
                  <div className="left-img">
                    <div
                      className={
                        item.finished ? "image old-background" : "image"
                      }
                      style={
                        item.finished ? {} : { backgroundColor: item.color }
                      }
                    >
                      {item.type == "icon" ? (
                        <IconFont
                          icon={item.icon}
                          style={{ fontSize: "20px" }}
                        />
                      ) : (
                        <IconFontSymbol
                          icon={item.icon}
                          style={
                            item.icon == "icon-upload_image"
                              ? { fontSize: "25px" }
                              : { fontSize: "20px" }
                          }
                        />
                      )}
                    </div>
                    <div className="image-right">
                      <div>{item.task_name}</div>
                      <div
                        style={
                          item.finished
                            ? { color: "#999999" }
                            : { color: item.color }
                        }
                      >
                        +{item.reward_yb} 云贝
                      </div>
                    </div>
                  </div>
                  <div
                    className={
                      item.finished ? "old-right-button" : "right-button"
                    }
                    style={
                      item.finished
                        ? { cursor: "not-allowed" }
                        : {
                            color: item.color,
                            borderColor: item.color
                          }
                    }
                    onClick={() => this.toTask(item.icon, item.finished)}
                  >
                    {item.finished
                      ? "已完成"
                      : item.icon == "icon-invite"
                      ? "去邀请"
                      : item.icon == "icon-questionnaire"
                      ? "去填写"
                      : item.icon == "icon-upload_image"
                      ? "去上传"
                      : "去绑定"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    );
  }
}

export default SigninModal;
