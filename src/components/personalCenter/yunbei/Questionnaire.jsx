import React, { Component } from "react";
import BackendNav from "../../common/BackendNav";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import { Checkbox, Button, Input, message } from "antd";
import { handleFetchPostJson } from "../../../request/request";
import "../../../style/questionnaire.less";
const questionnaire = require("../../../image/questionnaire.png");

class Questionnaire extends Component {
  constructor(props) {
    super(props);
    this.state = {
      disabled: false,
      check_question_obj: {
        question1: "",
        question2: "",
        question3: "",
        question4: "",
        question5: "",
        question6: "",
        question7: "",
        question8: "",
        question9: "",
        question10: ""
      },
      input_question_obj: {
        question1: "",
        question2: "",
        question3: "",
        question4: "",
        question5: "",
        question6: "",
        question7: "",
        question8: "",
        question9: "",
        question10: ""
      },
      question_list: [
        {
          title: "1. 您是通过以下哪个渠道获知并注册云平台的呢？",
          type: "input",
          tips: "question1",
          data: [
            {
              name: "项目用户",
              value: "项目用户"
            },
            {
              name: "好友介绍",
              value: "好友介绍"
            },
            {
              name: "【派森诺基因云】公众号",
              value: "【派森诺基因云】公众号"
            },
            {
              name: "【派森诺生物】公众号",
              value: "【派森诺生物】公众号"
            },
            {
              name: "【派森诺生物】视频号",
              value: "【派森诺生物】视频号"
            },
            {
              name: "简书",
              value: "简书"
            },
            {
              name: "知乎",
              value: "知乎"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "2. 您经常使用云平台中的哪些模块呢？",
          type: "input",
          tips: "question2",
          data: [
            {
              name: "云图汇",
              value: "云图汇"
            },
            {
              name: "云分析",
              value: "云分析"
            },
            {
              name: "云学院",
              value: "云学院"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "3. 您在使用云图汇小工具时，经常会做哪些操作？",
          type: "input",
          tips: "question3",
          data: [
            {
              name: '查看"绘图指南"',
              value: '查看"绘图指南"'
            },
            {
              name: "查看示例数据格式",
              value: "查看示例数据格式"
            },
            {
              name: "预先检查绘图数据的完整性和规范性",
              value: "预先检查绘图数据的完整性和规范性"
            },
            {
              name: '查看"图表调整"并尝试调整相关参数',
              value: '查看"图表调整"并尝试调整相关参数'
            },
            {
              name: "下载绘图结果后使用其它编辑软件进行二次微调",
              value: "下载绘图结果后使用其它编辑软件进行二次微调"
            },
            {
              name: "查看历史绘图项目",
              value: "查看历史绘图项目"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "4. 您希望后续云图汇增加哪些类型的工具研发？",
          type: "input",
          tips: "question4",
          data: [
            {
              name: "聚类分析",
              value: "聚类分析"
            },
            {
              name: "差异分析",
              value: "差异分析"
            },
            {
              name: "注释统计",
              value: "注释统计"
            },
            {
              name: "格式转化",
              value: "格式转化"
            },
            {
              name: "序列处理",
              value: "序列处理"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "5. 您希望云分析系统在以下哪些方面进行优化？",
          type: "input",
          tips: "question5",
          data: [
            {
              name: "增加批量修改样本名功能",
              value: "增加批量修改样本名功能"
            },
            {
              name: "增加详细的分析说明",
              value: "增加详细的分析说明"
            },
            {
              name: "增加常见问题解决方案",
              value: "增加常见问题解决方案"
            },
            {
              name: "提高分析任务运行效率",
              value: "提高分析任务运行效率"
            },
            {
              name: "增加分析设置和图表调整参数",
              value: "增加分析设置和图表调整参数"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "6. 您希望云分析增加哪些分析系统？",
          type: "input",
          tips: "question6",
          data: [
            {
              name: "单细胞转录组分析系统",
              value: "单细胞转录组分析系统"
            },
            {
              name: "宏基因组分析系统",
              value: "宏基因组分析系统"
            },
            {
              name: "蛋白代谢分析系统",
              value: "蛋白代谢分析系统"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "7. 您希望云学院推出以下哪些类型视频？",
          type: "input",
          tips: "question7",
          data: [
            {
              name: "理论学习类视频",
              value: "理论学习类视频"
            },
            {
              name: "平台操作类视频",
              value: "平台操作类视频"
            },
            {
              name: "生信分析类视频",
              value: "生信分析类视频"
            },
            {
              name: "论文指导类视频",
              value: "论文指导类视频"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "8. 您希望基因云增加以下哪些功能模块？",
          type: "input",
          tips: "question8",
          data: [
            {
              name: "用户文章",
              value: "用户文章"
            },
            {
              name: "技术文档",
              value: "技术文档"
            },
            {
              name: "交流论坛",
              value: "交流论坛"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title: "9. 您希望通过以下哪种方式反馈问题？",
          type: "input",
          tips: "question9",
          data: [
            {
              name: "平台消息中心",
              value: "平台消息中心"
            },
            {
              name: "邮件",
              value: "邮件"
            },
            {
              name: "QQ",
              value: "QQ"
            },
            {
              name: "微信",
              value: "微信"
            },
            {
              name: "其它",
              value: "其它",
              checked: false
            }
          ]
        },
        {
          title:
            "10. 如果您对派森诺基因云还有更多的宝贵建议，可以写在下方，谢谢你的支持与配合? ",
          type: "input",
          tips: "question10",
          data: []
        }
      ]
    };
  }

  onCheckBoxChange = (value, tips) => {
    const { question_list, check_question_obj, input_question_obj } =
      this.state;
    question_list.forEach(item => {
      if (item.tips == tips) {
        item.data[item.data.length - 1].checked =
          value.indexOf("其它") != -1 ? true : false;
      }
    });
    if (value.indexOf("其它") === -1) {
      check_question_obj[tips] = value.toString();
      input_question_obj[tips] = "";
    } else {
      value.splice(value.indexOf("其它"), 1);
      check_question_obj[tips] = value.toString();
    }
    this.setState({
      question_list: question_list,
      check_question_obj: check_question_obj
    });
  };

  inputChange = (value, tips) => {
    const { input_question_obj } = this.state;
    input_question_obj[tips] = value;
    this.setState({
      input_question_obj: input_question_obj
    });
  };

  submitQuestion = () => {
    const { check_question_obj, input_question_obj } = this.state;
    let param = {};
    for (let key in check_question_obj) {
      if (check_question_obj[key] == "") {
        if (input_question_obj[key] == "") {
          param[key] = "";
        } else {
          param[key] = input_question_obj[key];
        }
      } else {
        if (input_question_obj[key] == "") {
          param[key] = check_question_obj[key];
        } else {
          param[key] = check_question_obj[key] + "," + input_question_obj[key];
        }
      }
    }
    for (let key in param) {
      if (param[key].trim() == "") {
        message.warning(`第${key.split("n")[1]}题未填写，请完整填写问卷再提交`);
        return false;
      }
    }
    handleFetchPostJson("membership/enquete/", param).then(res => {
      if (res.data.code == 2000) {
        message.success("提交成功");
        this.setState({
          disabled: true
        });
      } else {
        message.warning(res.data.message);
      }
    });
  };

  render() {
    const { question_list, disabled } = this.state;
    return (
      <div className="backend-container">
        <div className="backend-nav-wrap">
          <HeaderNavBar background="black" />
          {/* <BackendNav isShow={true} /> */}
        </div>
        <div className="question-container">
          <div className="top-banner">
            <img src={questionnaire} />
          </div>
          <div className="question-detail">
            <div className="question-title">派森诺基因云用户问卷</div>
            <div className="sub-title">有了您的反馈，我们更有努力的方向</div>
            <div className="question-items">
              {question_list.map((item, index) => {
                return (
                  <div className="item-container" key={index}>
                    <div className="item-title">
                      {item.title}
                      {item.data.length !== 0 ? (
                        <span>[多选]</span>
                      ) : (
                        <span>[问答]</span>
                      )}
                    </div>
                    {item.data.length !== 0 && (
                      <div className="checkbox-container">
                        <Checkbox.Group
                          onChange={value =>
                            this.onCheckBoxChange(value, item.tips)
                          }
                        >
                          {item.data.map((data, i) => {
                            return (
                              <div className="checkbox-detail" key={i}>
                                <Checkbox value={data.value}>
                                  {data.name}
                                </Checkbox>
                              </div>
                            );
                          })}
                        </Checkbox.Group>
                      </div>
                    )}
                    {item.type == "input" ? (
                      item.data.length == 0 ? (
                        <div className="input-container">
                          <Input
                            placeholder="请输入"
                            onChange={e =>
                              this.inputChange(e.target.value, item.tips)
                            }
                          />
                        </div>
                      ) : item.data[item.data.length - 1].checked == true ? (
                        <div className="input-container">
                          <Input
                            placeholder="请输入"
                            onChange={e =>
                              this.inputChange(e.target.value, item.tips)
                            }
                          />
                        </div>
                      ) : null
                    ) : null}
                  </div>
                );
              })}
            </div>
            <div className="bottom-button">
              <Button
                type="primary"
                onClick={this.submitQuestion}
                disabled={disabled}
              >
                提交反馈
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Questionnaire;
