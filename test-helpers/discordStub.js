class ActionRowBuilder {
  constructor() {
    this.components = [];
  }

  addComponents(...components) {
    this.components.push(...components);
    return this;
  }
}

class ButtonBuilder {
  constructor() {
    this.data = {
      type: 2,
      custom_id: '',
      label: '',
      style: 1,
      disabled: false
    };
  }

  setCustomId(id) {
    this.data.custom_id = id;
    return this;
  }

  setLabel(label) {
    this.data.label = label;
    return this;
  }

  setStyle(style) {
    this.data.style = style;
    return this;
  }

  setDisabled(disabled) {
    this.data.disabled = Boolean(disabled);
    return this;
  }
}

const ButtonStyle = {
  Primary: 1,
  Secondary: 2,
  Success: 3,
  Danger: 4
};

class EmbedBuilder {
  constructor() {
    this.data = {
      fields: [],
      footer: null,
      color: null,
      description: '',
      title: '',
      timestamp: null
    };
  }

  setColor(color) {
    this.data.color = color;
    return this;
  }

  setTitle(title) {
    this.data.title = title;
    return this;
  }

  setDescription(description) {
    this.data.description = description;
    return this;
  }

  addFields(...fields) {
    this.data.fields.push(...fields);
    return this;
  }

  setFooter(footer) {
    this.data.footer = footer;
    return this;
  }

  setTimestamp() {
    this.data.timestamp = new Date().toISOString();
    return this;
  }
}

module.exports = {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
};
