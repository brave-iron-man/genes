import React, { PureComponent } from "react";
import { Modal, Input, Select, Icon, Popover, Checkbox, message } from "antd";
import $ from "jquery";
import { SortableContainer, SortableElement } from "react-sortable-hoc";
import arrayMove from "array-move";
import { IconFont } from "./IconFontComponent";
import { handleFetchPostJson } from "../../request/request";
import api from "../../fetch/processApi";
import "../../style/newGroup";
const planRe = /^(?![0-9_])(?!.*_$)[a-zA-Z0-9_]{1,8}$/i;
// /^(?![0-9-_\u4e00-\u9fa5])(?!.*[-_]$)[a-zA-Z0-9-_\u4e00-\u9fa5]{1,8}$/i;（支持中文）
const groupRe = /^(?![0-9_])(?!.*[-_]$)[a-zA-Z0-9_-]{1,8}$/i;
const forbidArr = ["NA", "na"];
const { Search } = Input;
const style = {
  input: {
    width: 180,
    height: 36
  },
  error: {
    height: 20,
    lineHeight: "20px",
    color: "#ff5050"
  },
  btnBox: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  cancel: {
    fontSize: 12,
    width: 65,
    height: 28,
    color: "#5A5E66",
    cursor: "pointer",
    borderRadius: 2,
    border: "1px solid #DCDFE6"
  },
  sure: {
    marginLeft: 20,
    color: "#fff",
    border: "none",
    background:
      "linear-gradient(270deg, rgba(0,92,255,1) 0%,rgba(20, 191, 255, 1) 100%)"
  },
  checkAllDefault: {
    position: "relative",
    top: 2,
    marginRight: 5,
    color: "#999"
  },
  checkAll: {
    cursor: "pointer",
    color: "#1d6af2"
  }
};

// 分组排序
const SortableItem = SortableElement(
  ({
    groupTabFn,
    checkChange,
    groupEdit,
    saveCancelName,
    groudNameEdit,
    select,
    check,
    value,
    popover,
    defaultInput,
    editValue,
    error,
    keyIndex
  }) => {
    return (
      <li
        className={`ngplcn-ul-li${select ? " ngplcn-ul-li-active" : ""}`}
        onClick={() => groupTabFn(keyIndex)}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: 38,
          fontSize: 16,
          fontFamily: "Helvetica",
          color: select ? "#1d6af2" : "rgba(0, 0, 0, 0.6)",
          zIndex: 1000
        }}
      >
        <Checkbox
          checked={check}
          onChange={e => checkChange(e, keyIndex)}
          onClick={e => {
            e.stopPropagation();
          }}
        />
        <span
          className="ngplcnu-li-txt"
          style={{
            margin: "0 5px",
            display: "inline-block",
            width: 50,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }}
        >
          {value}
        </span>
        <Popover
          placement="right"
          visible={popover}
          content={
            <div>
              <Input
                value={defaultInput}
                style={style.input}
                onChange={e => groupEdit(e, keyIndex)}
                placeholder="分组名"
              />
              <div style={style.error}>{!!editValue && error}</div>
              <div style={style.btnBox}>
                <div
                  onClick={e => {
                    e.stopPropagation();
                    saveCancelName("cancel", keyIndex);
                  }}
                  style={{ ...style.btnBox, ...style.cancel }}
                >
                  取消
                </div>
                <div
                  style={{
                    ...style.btnBox,
                    ...style.cancel,
                    ...style.sure
                  }}
                  onClick={e => {
                    e.stopPropagation();
                    saveCancelName("save", keyIndex);
                  }}
                >
                  保存
                </div>
              </div>
            </div>
          }
          overlayClassName="new-group-popover"
          overlayStyle={{ marginLeft: 20 }}
        >
          <Icon
            type="edit"
            className="ngplcnu-li-icon"
            onClick={e => {
              e.stopPropagation();
              groudNameEdit(popover, keyIndex);
            }}
          />
        </Popover>
      </li>
    );
  }
);
const SortableList = SortableContainer(
  ({
    defaultInput,
    groupArr,
    groupTabFn,
    checkChange,
    groupEdit,
    saveCancelName,
    groudNameEdit
  }) => {
    return (
      <ul className="ngplc-name-ul">
        {!!groupArr.length &&
          groupArr.map((item, index) => (
            <SortableItem
              key={item.value}
              index={index}
              keyIndex={index}
              value={item.value}
              select={item.select}
              check={item.check}
              popover={item.popover}
              defaultInput={defaultInput}
              editValue={item.editValue}
              error={item.error}
              groupTabFn={groupTabFn}
              checkChange={checkChange}
              groupEdit={groupEdit}
              saveCancelName={saveCancelName}
              groudNameEdit={groudNameEdit}
            />
          ))}
      </ul>
    );
  }
);

// 分组下的样品
const SortableGroupDetal = SortableElement(
  ({ value, keyIndex, groupDetailDel }) => (
    <li
      className="ngplcd-ul-li"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        height: 32,
        padding: "0 5px",
        marginRight: 10,
        marginBottom: 10,
        fontFamily: "Helvetica",
        // color: "rgba(0, 0, 0, 0.6)",
        cursor: "pointer",
        borderRadius: 2,
        background: "#eae9e9",
        zIndex: 1000
      }}
    >
      <span className="ngpcdu-li-txt">{value}</span>
      <Icon
        type="close-circle"
        className="ngplcdu-li-icon"
        onClick={() => groupDetailDel(keyIndex)}
      />
    </li>
  )
);
const SortableGroupDetailList = SortableContainer(
  ({ groupDetailArr, groupDetailDel }) => (
    <ul className="ngplc-detail-ul">
      {!!groupDetailArr.length &&
        groupDetailArr.map((val, index) => (
          <SortableGroupDetal
            key={val}
            index={index}
            keyIndex={index}
            value={val}
            groupDetailDel={groupDetailDel}
          />
        ))}
    </ul>
  )
);
export default class NewGroup extends PureComponent {
  state = {
    planName: "",
    planNameErr: "",
    groupName: "",
    groupNameErr: "",
    checkAll: false,
    indeterminate: false,
    defaultInput: "",
    groupArr: [
      // {
      //   select: true,
      //   check: false,
      //   popover: false,
      //   editValue: "",
      //   error: "",
      //   value: "group1",
      //   arr: []
      // }
    ],
    groupDetailArr: [],
    sampleArr: [],
    sampleOrigin: [],
    recordArr: ["origin", ...this.props.plan],
    recordValue: "origin",
    createBool: false,

    searchValue: "",
    searchArr: [],
    searchBool: false,
    searchAll: false
  };

  componentDidMount() {
    this.sampleList();
    // this.recordList();
    $(document).bind("click", e => {
      let target = $(e.target);
      let arr = $(".new-group-popover") ? $(".new-group-popover") : [];
      let icon = target.closest(".ngplcnu-li-icon").length;
      let popover = target.closest(".new-group-popover").length;
      for (let i = 0; i < arr.length; i++) {
        if (!icon && !popover && !arr[i].contains(e.target)) {
          let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
          group.forEach((item, index) => {
            group[index].popover = false;
          });
          this.setState({
            groupArr: group
          });
        }
      }
      e.stopPropagation();
    });
  }
  componentWillUnmount() {
    $(document).unbind("click");
  }

  // 获取样品列表
  sampleList = () => {
    handleFetchPostJson(api.sample_list_group, {
      project_id: this.props.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.setState({
          checkAll: false,
          indeterminate: false,
          groupArr: [],
          groupDetailArr: [],
          sampleArr: [...res.data.treat_list],
          sampleOrigin: [...res.data.treat_list]
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取分析记录列表
  recordList = () => {
    handleFetchPostJson(api.record_list, {
      project_id: this.props.project_id,
      long_chapter: this.props.long_chapter
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          recordArr: ["origin", ...res.data.record]
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取分析记录详情
  groupDetailFn = () => {
    handleFetchPostJson(api.group_detail, {
      project_id: this.props.project_id,
      record_id: this.state.recordValue
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.dataTransform(res.data.detail.arr);
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 分组调整
  recordChange = value => {
    // console.log(value);
    this.setState({
      searchArr: [],
      searchValue: "",
      searchAll: false,
      searchBool: false,
      recordValue: value
    });
    if (value === "origin") {
      this.setState({
        groupArr: [],
        groupDetailArr: [],
        checkAll: false,
        indeterminate: false,
        sampleArr: [...this.state.sampleOrigin]
      });
      // this.sampleList();
    } else {
      this.dataTransform(value);
      // this.groupDetailFn();
    }
  };
  // 数据转换
  dataTransform = type => {
    let arr = [];
    let detail = [];
    let origin = [...this.state.sampleOrigin];
    let planOrigin = [...JSON.parse(JSON.stringify(this.props.planOrigin))];
    let obj = planOrigin.find((item, index) => Object.keys(item)[0] === type);
    obj[type].forEach((item, index) => {
      arr.push({
        select: index ? false : true,
        check: false,
        popover: false,
        editValue: "",
        error: "",
        value: Object.keys(item)[0],
        arr: []
      });
      item[Object.keys(item)[0]].forEach((val, i) => {
        arr[index].arr.push(val);
        origin = origin.filter((value, j) => value !== val);
        if (!index) {
          detail.push(val);
        }
      });
    });
    // params = params.filter((item, index) => item.status === true);
    // params.forEach((item, index) => {
    //   if (item.status) {
    //     arr.push({
    //       select: index ? false : true,
    //       check: false,
    //       popover: false,
    //       editValue: "",
    //       error: "",
    //       value: item.group,
    //       arr: []
    //     });
    //     item.list.forEach((val, i) => {
    //       if (val.status) {
    //         arr[index].arr.push(val.value);
    //         origin = origin.filter((value, j) => val.value !== value);
    //         if (!index) {
    //           detail.push(val.value);
    //         }
    //       }
    //     });
    //   }
    // });
    this.setState({
      groupArr: arr,
      sampleArr: origin,
      groupDetailArr: detail,
      checkAll: false,
      indeterminate: false
    });
  };

  // 方案、分组
  planGroupName = (e, type) => {
    let params = {};
    if (e.target.value.length > 8) {
      return;
    }
    if (type === "planAdd") {
      if (groupRe.test(e.target.value)) {
        if (this.props.plan.indexOf(e.target.value) !== -1) {
          params.planNameErr = "分组方案已存在！";
        } else {
          params.planNameErr = "";
        }
      } else {
        params.planNameErr = "请输入正确的方案名称！";
      }
      params.planName = e.target.value;
    } else if (type === "groupAdd") {
      if (groupRe.test(e.target.value)) {
        let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
        let index = group.findIndex((item, i) => item.value === e.target.value);
        if (index !== -1) {
          params.groupNameErr = "分组名已存在！";
        } else {
          params.groupNameErr = "";
        }
      } else {
        params.groupNameErr = "请输入正确的分组名称！";
      }
      params.groupName = e.target.value;
    }
    this.setState({
      ...params
    });
  };

  // 添加分组
  addGroup = () => {
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    let index = group.findIndex((item, i) => item.arr.length === 0);
    if (!this.state.groupName || this.state.groupNameErr) {
      return;
    } else if (index !== -1) {
      message.error(`${group[index].value}分组无样品！`);
      return;
    } else if (forbidArr.indexOf(this.state.groupName) !== -1) {
      message.warn("分组名称不能为NA或na！");
      return;
    }
    group.forEach((item, index) => {
      group[index].select = false;
    });
    group.push({
      // group.unshift({
      select: true,
      check: false,
      popover: false,
      editValue: "",
      error: "",
      value: this.state.groupName,
      arr: []
    });
    this.setState({
      groupArr: group,
      groupName: "",
      groupDetailArr: []
    });
  };

  // 编辑分组
  groupEdit = (e, index) => {
    let { defaultInput } = this.state;
    if (e.target.value.length <= 8) {
      defaultInput = e.target.value;
    }
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    let findIndex = group.findIndex((item, i) => item.value === defaultInput);
    group[index].editValue = defaultInput;
    group[index].error =
      findIndex !== -1
        ? "分组名已存在！"
        : groupRe.test(defaultInput)
        ? ""
        : "请输入正确的分组名称！";

    this.setState({
      groupArr: group,
      defaultInput
    });
  };

  // 保存、取消分组修改
  saveCancelName = (type, index) => {
    let bool = false;
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    if (type === "save") {
      if (!group[index].error && groupRe.test(group[index].editValue)) {
        bool = false;
        group[index].value = group[index].editValue;
        group[index].editValue = "";
      } else {
        bool = true;
      }
    }
    group[index].popover = bool;
    this.setState({
      groupArr: group
    });
  };

  // 分组切换
  groupTabFn = index => {
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    group.forEach((item, i) => {
      group[i].select = false;
    });
    group[index].select = true;
    this.setState({
      groupArr: group,
      groupDetailArr: [...group[index].arr]
    });
  };

  // 分组单选
  checkChange = (e, index) => {
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    group[index].check = e.target.checked;
    let findArr = group.filter((item, index) => item.check === true);
    this.setState({
      groupArr: group,
      checkAll: group.length === findArr.length ? true : false,
      indeterminate:
        group.length === findArr.length || !findArr.length ? false : true
    });
  };

  // 分组全选
  checkAllChange = e => {
    let check = e.target.checked;
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    group.forEach((item, index) => {
      group[index].check = check;
    });
    this.setState({
      groupArr: group,
      checkAll: check,
      indeterminate: false
    });
  };
  // 分组删除
  groupDel = () => {
    if (!this.state.groupArr.length) return;
    let sample = [...this.state.sampleArr];
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    for (let i = 0; i < group.length; i++) {
      if (group[i].check) {
        sample = [...sample, ...group[i].arr];
        group.splice(i, 1);
        --i;
      }
    }
    if (group.length) {
      group[0].select = true;
    }
    this.setState({
      groupArr: group,
      checkAll: false,
      indeterminate: false,
      sampleArr: sample,
      searchBool: false,
      searchAll: false,
      searchValue: "",
      searchArr: [],
      groupDetailArr: group.length ? [...group[0].arr] : []
    });
  };

  // 分主池删除
  groupDetailDel = index => {
    let { searchArr, searchValue, searchBool } = this.state;
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    let sample = [...this.state.sampleArr];
    let groupDetail = [...this.state.groupDetailArr];
    let findIndex = group.findIndex((item, i) => item.select === true);
    sample.push(group[findIndex].arr[index]);
    groupDetail.splice(index, 1);
    group[findIndex].arr.splice(index, 1);
    // group.forEach((item, i) => {
    //   group[i].select = false;
    // });
    // group[0].select = true;
    this.setState({
      groupArr: group,
      sampleArr: sample,
      searchValue: "",
      searchArr: [],
      searchBool: false,
      searchAll: false,
      groupDetailArr: groupDetail
    });
  };
  // 样品池选中
  sampleSelect = index => {
    let obj = {};
    let { searchArr, searchValue } = this.state;
    if (!this.state.groupArr.length || (searchValue && !searchArr.length))
      return;
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    // let sample = [...this.state.sampleArr];
    let sample = [];
    if (searchValue) {
      sample = [...searchArr];
    } else {
      sample = [...this.state.sampleArr];
    }
    let groupDetail = [...this.state.groupDetailArr];
    let findIndex = group.findIndex((item, i) => item.select === true);
    if (findIndex === -1) return;
    group[findIndex].arr.push(sample[index]);
    groupDetail.push(sample[index]);
    let value = sample[index];
    sample.splice(index, 1);
    if (searchValue) {
      let arr = [];
      arr = this.state.sampleArr.filter((item, index) => item !== value);
      obj = {
        sampleArr: arr,
        searchArr: sample,
        searchAll: true
      };
    } else {
      obj.sampleArr = sample;
    }
    this.setState({
      ...obj,
      groupArr: group,
      // sampleArr: sample,
      groupDetailArr: groupDetail
    });
  };
  // 样品池全选
  sampleAllSelect = () => {
    let obj = {};
    let { searchArr, searchValue } = this.state;
    if (searchValue && !searchArr.length) return;
    if (!this.state.groupArr.length || !this.state.sampleArr.length) return;
    let sample = [];
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    // let sample = [...this.state.sampleArr];
    if (searchValue) {
      sample = [...searchArr];
    } else {
      sample = [...this.state.sampleArr];
    }
    let groupDetail = [...this.state.groupDetailArr];
    let findIndex = group.findIndex((item, i) => item.select === true);
    if (findIndex === -1) return;
    groupDetail = [...groupDetail, ...sample];
    group[findIndex].arr = [...groupDetail];
    sample.splice(0);

    if (searchValue) {
      let sampleArr = [];
      sampleArr = this.state.sampleArr.filter(
        item => searchArr.indexOf(item) === -1
      );
      obj = {
        sampleArr,
        searchArr: [],
        searchAll: true
      };
    } else {
      obj.sampleArr = [];
    }
    this.setState({
      ...obj,
      groupArr: group,
      // sampleArr: sample,
      groupDetailArr: groupDetail
    });
  };

  // 编辑分组名
  groudNameEdit = (bool, index) => {
    let group = [...JSON.parse(JSON.stringify(this.state.groupArr))];
    group.forEach((item, i) => {
      group[i].popover = false;
    });
    group[index].popover = !bool;
    this.setState({
      groupArr: group,
      defaultInput: group[index].value
    });
  };

  // 排序后的分组
  onSortEnd = ({ oldIndex, newIndex }) => {
    this.setState(({ groupArr }) => ({
      groupArr: arrayMove(groupArr, oldIndex, newIndex)
    }));
  };

  // 分组下的样品排序
  onSortEndGroupDetail = ({ oldIndex, newIndex }) => {
    let { groupArr, groupDetailArr } = this.state;
    let groupDetailMoveArr = arrayMove(groupDetailArr, oldIndex, newIndex);
    let index = groupArr.findIndex((item, index) => item.select === true);
    groupArr[index].arr = groupDetailMoveArr;
    this.setState({
      groupArr,
      groupDetailArr: groupDetailMoveArr
    });
  };

  // 确认
  sure = () => {
    let arr = [];
    let params = {
      info: {}
    };
    let { groupArr, planName, planNameErr } = this.state;
    let group = [...JSON.parse(JSON.stringify(groupArr))];
    let index = group.findIndex((item, index) => item.arr.length === 0);
    if (!planName || planNameErr) {
      message.error(
        !planName ? "请填写分组方案名称！" : "请输入正确的分组方案名称！"
      );
      return;
    } else if (forbidArr.indexOf(planName) !== -1) {
      message.warn("方案名称不能为NA或na！");
      return;
    } else if (!groupArr.length || index !== -1) {
      message.error(
        !groupArr.length ? "暂无分组！" : `${group[index].value}分组无样品！`
      );
      return;
    }
    if (this.state.createBool) return;
    // params.tname = planName;
    group.forEach((item, i) => {
      item.arr.forEach((val, j) => {
        params.info[val] = group[i].value;
      });
      arr.push({
        [item.value]: item.arr
      });
    });
    handleFetchPostJson(api.new_treat, {
      project_id: this.props.project_id,
      group_info: params,
      tname: planName,
      seq_info: arr
    })
      .then(res => {
        if (res && res.data.code === 2000) {
          this.setState({
            createBool: true
          });
          message.success(res.data.message);
          this.props.createPlan();
          this.props.showNewGroup();
        } else {
          message.error(res.data.message);
          this.setState({
            createBool: false
          });
        }
      })
      .catch(err => {});
  };

  // 样品搜索
  sampleSearch = e => {
    let searchArr = [];
    var value = e.target.value;
    let { sampleArr } = this.state;
    let arr = JSON.parse(JSON.stringify(sampleArr));
    if (value) {
      searchArr = arr.filter((item, index) => {
        if (item.indexOf(value) !== -1) return item;
      });
    }

    this.setState({
      searchArr,
      searchAll: false,
      searchValue: value,
      searchBool: !value || (value && searchArr.length) ? false : true
    });
  };

  render() {
    let {
      groupArr,
      indeterminate,
      checkAll,
      groupDetailArr,
      sampleArr,
      planName,
      groupName,
      planNameErr,
      groupNameErr,
      recordValue,
      recordArr,
      defaultInput,
      searchValue,
      searchArr,
      searchBool,
      searchAll
    } = this.state;
    return (
      <Modal
        // visible={true}
        centered
        visible={this.props.visible}
        okText="确认"
        cancelText="取消"
        title="新建分组"
        onCancel={this.props.showNewGroup}
        onOk={this.sure}
        className="new-group"
      >
        <div className="new-group-title">
          <div className="ng-title-left">
            <div className="ngt-left-top">
              <span className="ngtl-top-span">分组方案名称</span>
              <Input
                value={planName}
                className="gntl-top-input"
                onChange={e => this.planGroupName(e, "planAdd")}
              />
              <Popover
                placement="right"
                content={
                  <div>
                    <div>·必须以字母开头，支持字母，数字，中、下划线；</div>
                    <div>·不能包含空格特殊字符；</div>
                    <div>·最后一个字符不能为下划线或中划线；</div>
                    <div>·长度为1-8个字符；</div>
                  </div>
                }
              >
                <Icon type="question-circle" className="ngt-left-icon" />
              </Popover>
            </div>
            <div className="ngt-left-center">
              {!!planName.length && planNameErr}
            </div>
            <div className="ngt-left-bottom">
              <span className="ngtl-bottom-span">添加分组名称</span>
              <Search
                value={groupName}
                enterButton={<Icon type="plus" />}
                onChange={e => this.planGroupName(e, "groupAdd")}
                onSearch={e => this.addGroup("add")}
                className={`gntl-bottom-input${
                  groupName.length ? "" : " gntl-bottom-input-disabled"
                }`}
              />
              <Popover
                placement="right"
                content={
                  <div>
                    <div>·必须以字母开头，支持字母，数字，中、下划线；</div>
                    <div>·不能包含空格特殊字符；</div>
                    <div>·最后一个字符不能为下划线或中划线；</div>
                    <div>·长度为1-8个字符；</div>
                  </div>
                }
              >
                <Icon type="question-circle" className="ngt-left-icon" />
              </Popover>
            </div>
          </div>
          <div className="ng-title-right">
            <span className="ngt-right-span">基于分组调整</span>
            <Select
              defaultValue={recordValue}
              className="ngt-right-select"
              onChange={this.recordChange}
            >
              {!!recordArr.length &&
                recordArr.map((val, index) => (
                  <Select.Option value={val} key={val}>
                    {val === "origin" ? "自定义" : val}
                  </Select.Option>
                ))}
            </Select>
          </div>
        </div>
        <div className="new-group-center">
          {!!groupName.length && groupNameErr}
        </div>
        <div className="new-group-pool">
          <div className="ng-pool-left">
            <div className="ngp-left-title">
              <span className="ngpl-title-txt">分组池</span>
              <span>(*拖动分组或样品进行排序)</span>
            </div>
            <div className="ngp-left-content">
              <div className="ngpl-content-name">
                <SortableList
                  axis="y"
                  distance={10}
                  onSortEnd={this.onSortEnd}
                  defaultInput={defaultInput}
                  groupArr={groupArr}
                  groupTabFn={this.groupTabFn}
                  checkChange={this.checkChange}
                  groupEdit={this.groupEdit}
                  saveCancelName={this.saveCancelName}
                  groudNameEdit={this.groudNameEdit}
                />
                {/* <ul className="ngplc-name-ul">
                  {!!groupArr.length &&
                    groupArr.map((item, index) => (
                      <li
                        className={`ngplcn-ul-li${
                          item.select ? " ngplcn-ul-li-active" : ""
                        }`}
                        onClick={() => this.groupTabFn(index)}
                        key={item.value}
                      >
                        <Checkbox
                          checked={item.check}
                          onChange={e => this.checkChange(e, index)}
                          onClick={e => {
                            e.stopPropagation();
                          }}
                        />
                        <span className="ngplcnu-li-txt">{item.value}</span>
                        <Popover
                          placement="right"
                          visible={item.popover}
                          content={
                            <div>
                              <Input
                                value={defaultInput}
                                style={style.input}
                                onChange={e => this.groupEdit(e, index)}
                                placeholder="分组名"
                              />
                              <div style={style.error}>
                                {!!item.editValue && item.error}
                              </div>
                              <div style={style.btnBox}>
                                <div
                                  onClick={e => {
                                    e.stopPropagation();
                                    this.saveCancelName("cancel", index);
                                  }}
                                  style={{ ...style.btnBox, ...style.cancel }}
                                >
                                  取消
                                </div>
                                <div
                                  style={{
                                    ...style.btnBox,
                                    ...style.cancel,
                                    ...style.sure
                                  }}
                                  onClick={e => {
                                    e.stopPropagation();
                                    this.saveCancelName("save", index);
                                  }}
                                >
                                  保存
                                </div>
                              </div>
                            </div>
                          }
                          overlayClassName="new-group-popover"
                          overlayStyle={{ marginLeft: 20 }}
                        >
                          <Icon
                            type="edit"
                            className="ngplcnu-li-icon"
                            onClick={e => {
                              e.stopPropagation();
                              this.groudNameEdit(item.popover, index);
                            }}
                          />
                        </Popover>
                      </li>
                    ))}
                </ul> */}
              </div>
              <div className="ngpl-content-detail">
                <SortableGroupDetailList
                  axis="xy"
                  distance={10}
                  onSortEnd={this.onSortEndGroupDetail}
                  groupDetailArr={groupDetailArr}
                  groupDetailDel={this.groupDetailDel}
                />
                {/* <ul className="ngplc-detail-ul">
                  {!!groupDetailArr.length &&
                    groupDetailArr.map((val, index) => (
                      <li className="ngplcd-ul-li" key={val}>
                        <span className="ngpcdu-li-txt">{val}</span>
                        <Icon
                          type="close-circle"
                          className="ngplcdu-li-icon"
                          onClick={() => this.groupDetailDel(index)}
                        />
                      </li>
                    ))}
                </ul> */}
              </div>
            </div>
          </div>
          <div className="ng-pool-right">
            <div className="ngp-right-title">
              <div className="ngpr-title-search">
                <span className="ngprt-search-txt">样品池</span>
                <Input
                  value={searchValue}
                  prefix={<Icon type="search" style={{ color: "#999" }} />}
                  className="ngprt-search-input"
                  placeholder="样品名称"
                  onChange={this.sampleSearch}
                />
              </div>
              <div>
                <span onClick={this.sampleAllSelect}>
                  <IconFont
                    icon="icon-select1"
                    style={
                      sampleArr.length
                        ? { ...style.checkAllDefault, ...style.checkAll }
                        : { ...style.checkAllDefault }
                    }
                  />
                </span>
                <span className="ngpr-title-check">全选</span>
              </div>
            </div>
            <div className="ngp-right-content">
              <ul
                className={`ngpr-content-ul ${searchArr.length ? "" : " hide"}`}
              >
                {!!searchArr.length &&
                  searchArr.map((val, index) => (
                    <li
                      key={val}
                      className="ngprc-ul-li"
                      onClick={() => this.sampleSelect(index)}
                    >
                      <span className="ngprcu-li-txt">{val}</span>
                    </li>
                  ))}
              </ul>
              <ul
                className={`ngpr-content-ul ${
                  searchArr.length || searchBool || searchAll ? " hide" : ""
                }`}
              >
                {!!sampleArr.length &&
                  sampleArr.map((val, index) => (
                    <li
                      key={val}
                      className="ngprc-ul-li"
                      onClick={() => this.sampleSelect(index)}
                    >
                      <span className="ngprcu-li-txt">{val}</span>
                    </li>
                  ))}
              </ul>
              <div
                style={{
                  display: searchBool ? "block" : "none",
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  color: "#999"
                }}
              >
                暂无数据
              </div>
            </div>
          </div>
        </div>
        <div className="new-group-delete">
          <Checkbox
            disabled={groupArr.length ? false : true}
            indeterminate={indeterminate}
            onChange={this.checkAllChange}
            checked={checkAll}
          />
          <div
            className={`ng-delete-btn ${
              indeterminate || checkAll ? " ng-delete-btn-active" : ""
            }`}
            onClick={this.groupDel}
          >
            <Icon type="delete" className="ngd-btn-icon" />
            <span className="ngd-btn-txt">删除</span>
          </div>
        </div>
      </Modal>
    );
  }
}
