import React, { Component, Fragment } from "react";
import { Modal, Input, Tooltip, Icon, message } from "antd";
import api from "../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPatch,
  handleFetchPostJson
} from "../../request/request";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { userLenRe, reD } from "../../utils/utils";
import "../../style/shareProject";
const statusObj = {
  分享成功: "icon-success1",
  分享失败: "icon-failure",
  分享中: "icon-sharing"
};
export default class ShareProject extends Component {
  state = {
    userName: "",
    shareUserErr: "",
    usersArr: []
  };
  componentDidMount() {
    this.sharedUser();
  }
  // 输入用户名
  userChange = e => {
    let value = e.target.value;
    clearTimeout(this.timer);
    if (userLenRe.test(value) && !reD.test(value)) {
      this.timer = setTimeout(() => {
        clearTimeout(this.timer);
        if (userLenRe.test(value) && !reD.test(value)) {
          this.userName(value);
        }
      }, 500);
    } else {
      this.setState({
        shareUserErr: "请输入正确的用户名"
      });
    }
    this.setState({
      userName: e.target.value
    });
  };
  // 用户名接口
  userName = value => {
    handleFetchGet(api.userunique + value)
      .then(res => {
        if (res.data.code === 2000) {
          let shareUserErr;
          if (res.data.user_count) {
            if (res.data.username === this.props.args.userName) {
              shareUserErr = "不能填写自己的用户名！";
            } else {
              shareUserErr = "";
            }
          } else {
            shareUserErr = "该用户名不存在！";
          }
          this.setState({
            shareUserErr
          });
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };

  // 已分享用户列表
  sharedUser = () => {
    handleFetchPostJson(api.shared_user, {
      project_id: this.props.id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            usersArr: data.shared_list
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 分享项目
  shareFn = () => {
    handleFetchPostJson(api.share, {
      project_id: this.props.id,
      shared_uname: this.state.userName
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          message.success("分享提交成功！", 0.5, () => {
            this.props.sureCancel();
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  render() {
    const { shareUserErr, usersArr, userName } = this.state;
    const { visible, sureCancel } = this.props;
    return (
      <Fragment>
        <Modal
          visible={visible}
          title="项目分享"
          centered={true}
          wrapClassName="share-user"
          onCancel={() => sureCancel()}
          onOk={() => {
            let index = usersArr.findIndex(
              (item, i) => item.username === userName
            );
            if (!userName || shareUserErr) {
              return;
            } else if (usersArr.length >= 3) {
              message.error("最多只能分享3个用户！");
              return;
            } else if (index !== -1) {
              message.error("该项目已分享！");
              return;
            }
            this.shareFn();
          }}
        >
          <div className="share-user-content">
            <div className="su-content-label">
              <div className="suc-label-title">共享用户</div>
              <div className="suc-label-content">
                <Input
                  value={userName}
                  placeholder="请输入平台用户名"
                  className="sucl-content-input"
                  onChange={this.userChange}
                />
                <Tooltip title="仅支持原始分析结果分享">
                  <Icon type="question-circle" className="sucl-content-icon" />
                </Tooltip>
              </div>
              <div className="share-user-error">{shareUserErr}</div>
              <div className="suc-label-share">
                <div className="sucl-share-tool">
                  分享用户查看路径：【项目中心-》项目列表-》云分析-》共享项目】
                </div>
                <div className="sucl-share-title">
                  分享过的用户（*仅支持分享3个用户）
                </div>
                <ul className="sucl-share-ul">
                  {usersArr.map((item, index) => (
                    <li className="sucls-ul-li" key={item.username}>
                      <IconFontSymbol
                        icon={`${statusObj[item.share_state]}`}
                        style={{ fontSize: 32 }}
                      />
                      <div className="suclsu-li-txt">{item.username}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Modal>
      </Fragment>
    );
  }
}
